import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { PageConfig, SEOSettings } from "@/models/site";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { sanitizeObject } from "@/lib/security/crypto";
import { triggerRevalidate } from "@/lib/api/admin-resources";
import { hasPermission } from "@/lib/auth/permissions";
import { ensurePageConfigsSeeded } from "@/lib/page-config-seed";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ pageKey: string }> }
) {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  const { pageKey } = await context.params;
  await ensurePageConfigsSeeded();
  const item = await PageConfig.findOne({ pageKey }).lean();
  if (!item) return NextResponse.json({ error: "Page not found" }, { status: 404 });
  return NextResponse.json({ item });
}

function isSafeDestinationUrl(url: string): boolean {
  if (!url) return true;
  if (url === "whatsapp") return true;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ pageKey: string }> }
) {
  const { pageKey } = await context.params;
  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const mode = (raw as { mode?: "draft" | "publish" }).mode || "publish";
  const auth = await requireAdminApi(mode === "publish" ? "publish" : "edit");
  if (!auth.ok) return auth.response;

  if (mode === "publish" && !hasPermission(auth.admin.permissions, "publish")) {
    return NextResponse.json({ error: "Missing publish permission" }, { status: 403 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  delete clean._id;
  delete clean.pageKey;
  delete clean.mode;

  // Validate hero & section CTA URLs
  const hero = clean.hero as Record<string, unknown> | undefined;
  if (hero) {
    if (!isSafeDestinationUrl(String(hero.primaryCtaUrl || "")) || !isSafeDestinationUrl(String(hero.secondaryCtaUrl || ""))) {
      return NextResponse.json({ error: "Invalid button destination URL" }, { status: 400 });
    }
  }

  await connectDB();
  const existing = await PageConfig.findOne({ pageKey });
  if (!existing) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  if (mode === "draft") {
    existing.draftSnapshot = clean;
    existing.hasUnpublishedChanges = true;
    await existing.save();

    await logAdminActivity({
      admin: auth.admin,
      action: "SAVE_PAGE_DRAFT",
      module: "page-content",
      targetId: pageKey,
      summary: `Saved draft changes for page: ${pageKey}`,
      ipAddress: auth.ip,
    });
    return NextResponse.json({ item: existing });
  }

  // Publish mode: apply fields, clear draftSnapshot, update SEO mirror, revalidate caches
  Object.assign(existing, {
    ...clean,
    status: "published",
    isPublished: clean.isPublished !== false,
    draftSnapshot: null,
    hasUnpublishedChanges: false,
    publishedAt: new Date(),
  });
  await existing.save();

  if (existing.seo) {
    await SEOSettings.updateOne(
      { routeKey: pageKey },
      {
        $set: {
          metaTitle: existing.seo.metaTitle,
          metaDescription: existing.seo.metaDescription,
          canonicalPath: existing.seo.canonicalPath || existing.routePath,
          ogImage: existing.seo.ogImage,
        },
      },
      { upsert: true }
    );
  }

  await logAdminActivity({
    admin: auth.admin,
    action: "PUBLISH_PAGE",
    module: "page-content",
    targetId: pageKey,
    summary: `Published page configuration: ${pageKey}`,
    ipAddress: auth.ip,
  });

  const route = existing.routePath === "/" ? "" : existing.routePath;
  triggerRevalidate([`/en${route}`, `/bn${route}`, "/en", "/bn", "/sitemap.xml"]);

  return NextResponse.json({ item: existing });
}
