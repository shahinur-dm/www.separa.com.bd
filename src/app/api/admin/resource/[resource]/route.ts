import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { ADMIN_RESOURCES, triggerRevalidate } from "@/lib/api/admin-resources";
import { escapeRegex, sanitizeObject } from "@/lib/security/crypto";
import { slugify } from "@/lib/utils";
import { hasPermission } from "@/lib/auth/permissions";

function getNestedValue(obj: Record<string, unknown>, pathStr: string): string {
  const parts = pathStr.split(".");
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur && typeof cur === "object") cur = (cur as Record<string, unknown>)[part];
    else return "";
  }
  return typeof cur === "string" ? cur : "";
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const cfg = ADMIN_RESOURCES[resource];
  if (!cfg) {
    return NextResponse.json({ error: `Unknown resource: ${resource}` }, { status: 404 });
  }

  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await connectDB();
  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const status = sp.get("status");
  const category = sp.get("category");
  const countrySlug = sp.get("countrySlug");
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(sp.get("limit") || 25)));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (countrySlug) filter.countrySlug = countrySlug;

  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = cfg.searchFields.map((field) => ({ [field]: regex }));
  }

  const [items, total] = await Promise.all([
    cfg.model.find(filter).sort(cfg.defaultSort).skip(skip).limit(limit).lean(),
    cfg.model.countDocuments(filter),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const cfg = ADMIN_RESOURCES[resource];
  if (!cfg) {
    return NextResponse.json({ error: `Unknown resource: ${resource}` }, { status: 404 });
  }
  if (cfg.readOnly) {
    return NextResponse.json({ error: "Resource is read-only" }, { status: 405 });
  }

  const auth = await requireAdminApi("create");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  if (clean.isPublished === true && !hasPermission(auth.admin.permissions, "publish")) {
    clean.isPublished = false;
  }

  if (cfg.autoSlugFrom && !clean.slug) {
    const sourceText = getNestedValue(clean, cfg.autoSlugFrom);
    if (sourceText) {
      clean.slug = `${slugify(sourceText)}-${Date.now().toString(36).slice(-4)}`;
    }
  }

  try {
    await connectDB();
    const created = await cfg.model.create(clean);
    await logAdminActivity({
      admin: auth.admin,
      action: "CREATE",
      module: resource,
      targetId: String(created._id),
      summary: `Created ${cfg.label} record (${String(created._id)})`,
      ipAddress: auth.ip,
    });
    triggerRevalidate(cfg.revalidatePaths);
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create record";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
