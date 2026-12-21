import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Blog, BlogCategory } from "@/models/blog";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { sanitizeObject } from "@/lib/security/crypto";
import { slugify } from "@/lib/utils";
import {
  blogInputSchema,
  estimateReadingTimeMinutes,
  sanitizeBlogHtml,
} from "@/lib/blog-utils";
import { triggerRevalidate } from "@/lib/api/admin-resources";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await connectDB();
  const item = await Blog.findById(id).lean();
  if (!item) return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("edit");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  await connectDB();
  const existing = await Blog.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);

  // Support lightweight status or featured toggles as well as full editor saves
  if (
    Object.keys(clean).every((k) => k === "status" || k === "isFeatured" || k === "publishedAt")
  ) {
    if (typeof clean.status === "string" && (clean.status === "draft" || clean.status === "published")) {
      if (!hasPermission(auth.admin.permissions, "publish")) {
        return NextResponse.json({ error: "Missing publish permission" }, { status: 403 });
      }
      existing.status = clean.status;
      if (clean.status === "published" && !existing.publishedAt) {
        existing.publishedAt = new Date();
      }
    }
    if (typeof clean.isFeatured === "boolean") {
      existing.isFeatured = clean.isFeatured;
    }
    await existing.save();

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE_BLOG_STATUS",
      module: "blogs",
      targetId: String(existing._id),
      summary: `Updated blog "${existing.title.en}" (status: ${existing.status}, featured: ${existing.isFeatured})`,
      ipAddress: auth.ip,
    });

    triggerRevalidate([
      "/en/blog",
      "/bn/blog",
      `/en/blog/${existing.slug}`,
      `/bn/blog/${existing.slug}`,
      "/sitemap.xml",
    ]);

    return NextResponse.json({ item: existing });
  }

  const parsed = blogInputSchema.safeParse(clean);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation error", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const oldSlug = existing.slug;
  const nextSlug = slugify(data.slug || data.title.en);
  if (!nextSlug) {
    return NextResponse.json({ error: "Unable to generate valid URL slug" }, { status: 400 });
  }

  if (nextSlug !== oldSlug) {
    const clash = await Blog.findOne({ slug: nextSlug, _id: { $ne: existing._id } }).select("_id").lean();
    if (clash) {
      return NextResponse.json(
        { error: `Another blog already uses slug "${nextSlug}".` },
        { status: 409 }
      );
    }
  }

  if (data.status !== existing.status && !hasPermission(auth.admin.permissions, "publish")) {
    return NextResponse.json({ error: "Missing publish permission to change publish status" }, { status: 403 });
  }

  const categoryDoc = await BlogCategory.findOne({ slug: data.categorySlug.toLowerCase() }).lean();
  const sanitizedEn = sanitizeBlogHtml(data.contentHtml.en || "");
  const sanitizedBn = sanitizeBlogHtml(data.contentHtml.bn || "");
  const readingTimeMinutes = estimateReadingTimeMinutes(sanitizedEn || sanitizedBn || data.shortDescription.en || "");

  existing.title = data.title;
  existing.slug = nextSlug;
  existing.categorySlug = categoryDoc ? categoryDoc.slug : data.categorySlug.toLowerCase();
  existing.categoryName = categoryDoc
    ? categoryDoc.name
    : { en: data.categorySlug, bn: data.categorySlug };
  existing.featuredImage = data.featuredImage || "/images/demo/hero-tours.webp";
  existing.imageAlt = {
    en: data.imageAlt.en || data.title.en,
    bn: data.imageAlt.bn || data.title.bn || data.title.en,
  };
  existing.shortDescription = data.shortDescription;
  existing.contentHtml = { en: sanitizedEn, bn: sanitizedBn };
  existing.authorName = data.authorName || existing.authorName;
  existing.tags = data.tags.filter(Boolean);
  if (data.publishedAt) existing.publishedAt = new Date(data.publishedAt);
  existing.isFeatured = data.isFeatured;
  existing.status = data.status;
  existing.seoMetaTitle = {
    en: data.seoMetaTitle.en || data.title.en,
    bn: data.seoMetaTitle.bn || data.title.bn || data.title.en,
  };
  existing.seoMetaDescription = {
    en: data.seoMetaDescription.en || data.shortDescription.en,
    bn: data.seoMetaDescription.bn || data.shortDescription.bn || data.shortDescription.en,
  };
  existing.ogImage = data.ogImage || data.featuredImage || "/images/demo/hero-tours.webp";
  existing.readingTimeMinutes = readingTimeMinutes;

  await existing.save();

  await logAdminActivity({
    admin: auth.admin,
    action: "UPDATE_BLOG",
    module: "blogs",
    targetId: String(existing._id),
    summary: `Updated blog "${existing.title.en}" (${existing.status})`,
    ipAddress: auth.ip,
  });

  triggerRevalidate([
    "/en/blog",
    "/bn/blog",
    `/en/blog/${oldSlug}`,
    `/bn/blog/${oldSlug}`,
    `/en/blog/${nextSlug}`,
    `/bn/blog/${nextSlug}`,
    "/sitemap.xml",
  ]);

  return NextResponse.json({ item: existing });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("delete");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await connectDB();
  const deleted = await Blog.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }

  await logAdminActivity({
    admin: auth.admin,
    action: "DELETE_BLOG",
    module: "blogs",
    targetId: String(deleted._id),
    summary: `Deleted blog "${deleted.title.en}" (${deleted.slug})`,
    ipAddress: auth.ip,
  });

  triggerRevalidate([
    "/en/blog",
    "/bn/blog",
    `/en/blog/${deleted.slug}`,
    `/bn/blog/${deleted.slug}`,
    "/sitemap.xml",
  ]);

  return NextResponse.json({ success: true });
}
