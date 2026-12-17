import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { AdminUser, Role } from "@/models/auth";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { hashPassword } from "@/lib/security/crypto";
import { DEFAULT_ROLES } from "@/lib/auth/permissions";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("manage_users");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  await connectDB();
  const user = await AdminUser.findById(id);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (typeof body.name === "string" && body.name.trim()) user.name = body.name.trim();
  if (typeof body.isActive === "boolean") user.isActive = body.isActive;
  if (typeof body.roleSlug === "string") {
    const roleDoc = await Role.findOne({ slug: body.roleSlug }).lean();
    const fallback = DEFAULT_ROLES.find((r) => r.slug === body.roleSlug);
    user.roleSlug = body.roleSlug;
    user.roleName = roleDoc?.name || fallback?.name || user.roleName;
  }
  if (typeof body.password === "string" && body.password.length >= 8) {
    user.passwordHash = await hashPassword(body.password);
  }

  await user.save();
  await logAdminActivity({
    admin: auth.admin,
    action: "UPDATE_ADMIN_USER",
    module: "users",
    targetId: id,
    summary: `Updated admin user ${user.email}`,
    ipAddress: auth.ip,
  });

  return NextResponse.json({
    item: {
      _id: user._id,
      name: user.name,
      email: user.email,
      roleSlug: user.roleSlug,
      roleName: user.roleName,
      isActive: user.isActive,
    },
  });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("manage_users");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (id === auth.admin.userId) {
    return NextResponse.json({ error: "You cannot delete your own active admin account." }, { status: 400 });
  }

  await connectDB();
  const deleted = await AdminUser.findByIdAndDelete(id);
  if (!deleted) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await logAdminActivity({
    admin: auth.admin,
    action: "DELETE_ADMIN_USER",
    module: "users",
    targetId: id,
    summary: `Deleted admin user ${deleted.email}`,
    ipAddress: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
