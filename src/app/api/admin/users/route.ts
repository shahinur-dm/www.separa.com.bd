import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { AdminUser, Role } from "@/models/auth";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { hashPassword } from "@/lib/security/crypto";
import { DEFAULT_ROLES } from "@/lib/auth/permissions";

const createAdminSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  roleSlug: z.string().min(2),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const auth = await requireAdminApi("manage_users");
  if (!auth.ok) return auth.response;

  await connectDB();
  const [users, roles] = await Promise.all([
    AdminUser.find().select("-passwordHash").sort({ createdAt: -1 }).lean(),
    Role.find().sort({ name: 1 }).lean(),
  ]);
  return NextResponse.json({ items: users, roles });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("manage_users");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = createAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  await connectDB();
  const email = parsed.data.email.toLowerCase();
  const exists = await AdminUser.findOne({ email }).lean();
  if (exists) {
    return NextResponse.json({ error: "An admin user with this email already exists." }, { status: 409 });
  }

  const roleDoc = await Role.findOne({ slug: parsed.data.roleSlug }).lean();
  const fallback = DEFAULT_ROLES.find((r) => r.slug === parsed.data.roleSlug);
  const roleName = roleDoc?.name || fallback?.name || "Admin";

  const created = await AdminUser.create({
    name: parsed.data.name,
    email,
    passwordHash: await hashPassword(parsed.data.password),
    roleSlug: parsed.data.roleSlug,
    roleName,
    isActive: parsed.data.isActive,
  });

  await logAdminActivity({
    admin: auth.admin,
    action: "CREATE_ADMIN_USER",
    module: "users",
    targetId: String(created._id),
    summary: `Created admin user ${email} (${roleName})`,
    ipAddress: auth.ip,
  });

  return NextResponse.json(
    {
      item: {
        _id: created._id,
        name: created.name,
        email: created.email,
        roleSlug: created.roleSlug,
        roleName: created.roleName,
        isActive: created.isActive,
      },
    },
    { status: 201 }
  );
}
