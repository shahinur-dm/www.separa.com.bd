import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { AdminUser, Role, Permission, Session, ActivityLog } from "@/models/auth";
import { hashPassword, hashToken } from "@/lib/security/crypto";
import { DEFAULT_ROLES, hasPermission, PERMISSION_KEYS, type PermissionKey } from "./permissions";

export const SESSION_COOKIE_NAME = "shukran_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface AuthenticatedAdmin {
  userId: string;
  name: string;
  email: string;
  roleSlug: string;
  roleName: string;
  permissions: PermissionKey[];
}

export async function createAdminSession(userId: string, ipAddress: string, userAgent: string): Promise<string> {
  await connectDB();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await Session.create({
    userId,
    tokenHash,
    ipAddress,
    userAgent: userAgent.slice(0, 300),
    expiresAt,
  });

  return rawToken;
}

function isHttpsRequest(request?: NextRequest): boolean {
  if (request) {
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
    if (forwardedProto) return forwardedProto === "https";
    return request.nextUrl.protocol === "https:";
  }
  return (
    process.env.NODE_ENV === "production" &&
    (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://")
  );
}

export async function ensureConfiguredAdminUser(): Promise<void> {
  await connectDB();

  const existingRoleCount = await Role.countDocuments();
  if (existingRoleCount === 0) {
    for (const key of PERMISSION_KEYS) {
      await Permission.updateOne(
        { key },
        { $setOnInsert: { key, label: key.replace(/_/g, " ").toUpperCase(), description: `Allows ${key}` } },
        { upsert: true }
      );
    }
    for (const role of DEFAULT_ROLES) {
      await Role.updateOne({ slug: role.slug }, { $setOnInsert: { ...role, isSystem: true } }, { upsert: true });
    }
  }

  const existingAdmins = await AdminUser.countDocuments();
  if (existingAdmins === 0) {
    const initEmail = (process.env.INITIAL_ADMIN_EMAIL || "").trim().toLowerCase();
    const initPassword = process.env.INITIAL_ADMIN_PASSWORD || "";
    const initName = (process.env.INITIAL_ADMIN_NAME || "Super Administrator").trim();
    if (initEmail && initPassword.length >= 8) {
      await AdminUser.create({
        name: initName,
        email: initEmail,
        passwordHash: await hashPassword(initPassword),
        roleSlug: "super-admin",
        roleName: "Super Admin",
        isActive: true,
      });
    }
  }
}

export function attachSessionCookie(res: NextResponse, rawToken: string, request?: NextRequest) {
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export function clearSessionCookie(res: NextResponse, request?: NextRequest) {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 0,
  });
}

export async function getAdminSession(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken || rawToken.length < 32) return null;

  await connectDB();
  const tokenHash = hashToken(rawToken);
  const session = await Session.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  }).lean();

  if (!session) return null;

  const user = await AdminUser.findById(session.userId).lean();
  if (!user || !user.isActive) return null;

  const roleDoc = await Role.findOne({ slug: user.roleSlug }).lean();
  const fallbackRole = DEFAULT_ROLES.find((r) => r.slug === user.roleSlug);
  const basePermissions =
    user.roleSlug === "super-admin"
      ? [...PERMISSION_KEYS]
      : Array.from(
          new Set([
            ...(roleDoc?.permissions || []),
            ...(roleDoc ? [] : fallbackRole?.permissions || []),
            ...(user.roleSlug === "admin" || user.roleSlug === "booking-manager" || user.roleSlug === "recruitment-manager"
              ? (fallbackRole?.permissions || []).filter((p) => p.includes("_") && p !== "access_private_docs" && p !== "manage_settings" && p !== "manage_users")
              : []),
          ])
        );
  const merged = Array.from(new Set([...basePermissions, ...(user.customPermissions || [])])) as PermissionKey[];

  return {
    userId: String(user._id),
    name: user.name,
    email: user.email,
    roleSlug: user.roleSlug,
    roleName: user.roleName,
    permissions: merged,
  };
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return;
  await connectDB();
  await Session.updateOne({ tokenHash: hashToken(rawToken) }, { $set: { revokedAt: new Date() } });
}

export async function requireAdminApi(requiredPermission: PermissionKey): Promise<
  | { ok: true; admin: AuthenticatedAdmin; ip: string }
  | { ok: false; response: NextResponse }
> {
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "127.0.0.1";

  const admin = await getAdminSession();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }

  if (!hasPermission(admin.permissions, requiredPermission)) {
    return {
      ok: false,
      response: NextResponse.json({ error: `Missing permission: ${requiredPermission}` }, { status: 403 }),
    };
  }

  return { ok: true, admin, ip };
}

export async function logAdminActivity(params: {
  admin: AuthenticatedAdmin;
  action: string;
  module: string;
  targetId?: string;
  summary: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await connectDB();
    await ActivityLog.create({
      actorId: params.admin.userId,
      actorEmail: params.admin.email,
      actorRole: params.admin.roleSlug,
      action: params.action,
      module: params.module,
      targetId: params.targetId || "",
      summary: params.summary,
      ipAddress: params.ipAddress || "",
      metadata: params.metadata || {},
    });
  } catch (err) {
    console.error("Failed to write activity log:", err);
  }
}
