import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureConnectedAndSeeded } from "@/lib/public-data";
import { Blog, BlogCategory } from "@/models/blog";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { sanitizeObject } from "@/lib/security/crypto";
import { slugify } from "@/lib/utils";
import { blogCategoryInputSchema } from "@/lib/blog-utils";
import { triggerRevalidate } from "@/lib/api/admin-resources";

export async function GET() {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await ensureConnectedAndSeeded();
  const [categories, counts] = await Promise.all([
    BlogCategory.find().sort({ displayOrder: 1, "name.en": 1 }).lean(),
    Blog.aggregate([
      { $group: { _id: "$categorySlug", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map<string, number>();
  for (const row of counts) {
    if (row._id) countMap.set(String(row._id), Number(row.count || 0));
  }

  const items = categories.map((cat) => ({
    ...cat,
    blogCount: countMap.get(cat.slug) || 0,
  }));

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("create");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  const parsed = blogCategoryInputSchema.safeParse(clean);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation error" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = slugify(data.slug || data.name.en);
  if (!slug) {
    return NextResponse.json({ error: "Invalid category slug" }, { status: 400 });
  }

  await connectDB();
  const clash = await BlogCategory.findOne({ slug }).select("_id").lean();
  if (clash) {
    return NextResponse.json({ error: `Category slug "${slug}" already exists.` }, { status: 409 });
  }

  const created = await BlogCategory.create({
    name: data.name,
    slug,
    description: data.description,
    displayOrder: data.displayOrder,
    isActive: data.isActive,
  });

  await logAdminActivity({
    admin: auth.admin,
    action: "CREATE_BLOG_CATEGORY",
    module: "blogs",
    targetId: String(created._id),
    summary: `Created blog category "${created.name.en}"`,
    ipAddress: auth.ip,
  });

  triggerRevalidate(["/en/blog", "/bn/blog", "/sitemap.xml"]);

  return NextResponse.json({ item: created }, { status: 201 });
}
