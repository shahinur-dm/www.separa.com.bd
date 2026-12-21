import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureConnectedAndSeeded } from "@/lib/public-data";
import { Blog, BlogCategory } from "@/models/blog";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { escapeRegex, sanitizeObject } from "@/lib/security/crypto";
import { slugify } from "@/lib/utils";
import {
  blogInputSchema,
  estimateReadingTimeMinutes,
  sanitizeBlogHtml,
} from "@/lib/blog-utils";
import { triggerRevalidate } from "@/lib/api/admin-resources";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await ensureConnectedAndSeeded();
  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const status = sp.get("status") || "";
  const category = sp.get("category") || "";
  const featured = sp.get("featured") || "";
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(sp.get("limit") || 20)));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (status === "draft" || status === "published") {
    filter.status = status;
  }
  if (category && category !== "all") {
    filter.categorySlug = category.toLowerCase();
  }
  if (featured === "true") {
    filter.isFeatured = true;
  }
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { "title.en": regex },
      { "title.bn": regex },
      { slug: regex },
      { authorName: regex },
      { tags: regex },
    ];
  }

  const [items, total, publishedCount, draftCount, featuredCount, categories] = await Promise.all([
    Blog.find(filter).sort({ updatedAt: -1, publishedAt: -1 }).skip(skip).limit(limit).lean(),
    Blog.countDocuments(filter),
    Blog.countDocuments({ status: "published" }),
    Blog.countDocuments({ status: "draft" }),
    Blog.countDocuments({ isFeatured: true }),
    BlogCategory.find().sort({ displayOrder: 1, "name.en": 1 }).lean(),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    summary: { publishedCount, draftCount, featuredCount },
    categories,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("create");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  const parsed = blogInputSchema.safeParse(clean);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation error", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const baseSlug = slugify(data.slug || data.title.en);
  if (!baseSlug) {
    return NextResponse.json({ error: "Unable to generate valid URL slug" }, { status: 400 });
  }

  await connectDB();
  const existingSlug = await Blog.findOne({ slug: baseSlug }).select("_id").lean();
  if (existingSlug) {
    return NextResponse.json(
      { error: `A blog with slug "${baseSlug}" already exists. Please use a unique URL slug.` },
      { status: 409 }
    );
  }

  const categoryDoc = await BlogCategory.findOne({ slug: data.categorySlug.toLowerCase() }).lean();
  const finalStatus =
    data.status === "published" && !hasPermission(auth.admin.permissions, "publish")
      ? "draft"
      : data.status;

  const sanitizedEn = sanitizeBlogHtml(data.contentHtml.en || "");
  const sanitizedBn = sanitizeBlogHtml(data.contentHtml.bn || "");
  const readingTimeMinutes = estimateReadingTimeMinutes(sanitizedEn || sanitizedBn || data.shortDescription.en || "");

  const created = await Blog.create({
    title: data.title,
    slug: baseSlug,
    categorySlug: categoryDoc ? categoryDoc.slug : data.categorySlug.toLowerCase(),
    categoryName: categoryDoc
      ? categoryDoc.name
      : { en: data.categorySlug, bn: data.categorySlug },
    featuredImage: data.featuredImage || "/images/demo/hero-tours.webp",
    imageAlt: {
      en: data.imageAlt.en || data.title.en,
      bn: data.imageAlt.bn || data.title.bn || data.title.en,
    },
    shortDescription: data.shortDescription,
    contentHtml: { en: sanitizedEn, bn: sanitizedBn },
    authorName: data.authorName || auth.admin.name,
    tags: data.tags.filter(Boolean),
    publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date(),
    isFeatured: data.isFeatured,
    status: finalStatus,
    seoMetaTitle: {
      en: data.seoMetaTitle.en || data.title.en,
      bn: data.seoMetaTitle.bn || data.title.bn || data.title.en,
    },
    seoMetaDescription: {
      en: data.seoMetaDescription.en || data.shortDescription.en,
      bn: data.seoMetaDescription.bn || data.shortDescription.bn || data.shortDescription.en,
    },
    ogImage: data.ogImage || data.featuredImage || "/images/demo/hero-tours.webp",
    readingTimeMinutes,
  });

  await logAdminActivity({
    admin: auth.admin,
    action: "CREATE_BLOG",
    module: "blogs",
    targetId: String(created._id),
    summary: `Created blog "${created.title.en}" (${created.status})`,
    ipAddress: auth.ip,
  });

  triggerRevalidate([
    "/en/blog",
    "/bn/blog",
    `/en/blog/${created.slug}`,
    `/bn/blog/${created.slug}`,
    "/sitemap.xml",
  ]);

  return NextResponse.json({ item: created }, { status: 201 });
}
