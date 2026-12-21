import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Blog, BlogCategory } from "@/models/blog";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { sanitizeObject } from "@/lib/security/crypto";
import { slugify } from "@/lib/utils";
import { blogCategoryInputSchema } from "@/lib/blog-utils";
import { triggerRevalidate } from "@/lib/api/admin-resources";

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
  const cat = await BlogCategory.findById(id);
  if (!cat) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  const clean = sanitizeObject(raw as Record<string, unknown>);
  const parsed = blogCategoryInputSchema.safeParse(clean);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation error" },
      { status: 400 }
    );
  }

  const oldSlug = cat.slug;
  const nextSlug = slugify(parsed.data.slug || parsed.data.name.en);
  if (!nextSlug) {
    return NextResponse.json({ error: "Invalid category slug" }, { status: 400 });
  }
  if (nextSlug !== oldSlug) {
    const clash = await BlogCategory.findOne({ slug: nextSlug, _id: { $ne: cat._id } }).select("_id").lean();
    if (clash) {
      return NextResponse.json({ error: `Category slug "${nextSlug}" already exists.` }, { status: 409 });
    }
  }

  cat.name = parsed.data.name;
  cat.slug = nextSlug;
  cat.description = parsed.data.description;
  cat.displayOrder = parsed.data.displayOrder;
  cat.isActive = parsed.data.isActive;
  await cat.save();

  await Blog.updateMany(
    { categorySlug: oldSlug },
    { $set: { categorySlug: nextSlug, categoryName: cat.name } }
  );

  await logAdminActivity({
    admin: auth.admin,
    action: "UPDATE_BLOG_CATEGORY",
    module: "blogs",
    targetId: String(cat._id),
    summary: `Updated blog category "${cat.name.en}"`,
    ipAddress: auth.ip,
  });

  triggerRevalidate(["/en/blog", "/bn/blog", "/sitemap.xml"]);

  return NextResponse.json({ item: cat });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("delete");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await connectDB();
  const cat = await BlogCategory.findById(id);
  if (!cat) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  const inUseCount = await Blog.countDocuments({ categorySlug: cat.slug });
  if (inUseCount > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete "${cat.name.en}" because ${inUseCount} blog article(s) currently belong to it. Reassign those articles first.`,
      },
      { status: 409 }
    );
  }

  await BlogCategory.findByIdAndDelete(id);

  await logAdminActivity({
    admin: auth.admin,
    action: "DELETE_BLOG_CATEGORY",
    module: "blogs",
    targetId: String(cat._id),
    summary: `Deleted blog category "${cat.name.en}"`,
    ipAddress: auth.ip,
  });

  triggerRevalidate(["/en/blog", "/bn/blog"]);
  return NextResponse.json({ success: true });
}
