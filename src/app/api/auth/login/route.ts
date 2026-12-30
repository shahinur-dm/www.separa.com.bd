import { NextResponse, type NextRequest } from "next/server";
import { ensureConnectedAndSeeded } from "@/lib/public-data";
import { AdminUser, ActivityLog } from "@/models/auth";
import { loginSchema } from "@/lib/validation/schemas";
import { verifyPassword } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  attachSessionCookie,
  createAdminSession,
  ensureConfiguredAdminUser,
} from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    await ensureConnectedAndSeeded().catch(() => {});
    await ensureConfiguredAdminUser();
    const email = parsed.data.email.trim().toLowerCase();
    const user = await AdminUser.findOne({ email });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return NextResponse.json(
        { error: "Account temporarily locked due to failed attempts. Try again later." },
        { status: 423 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await user.save();
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    user.lastLoginAt = new Date();
    await user.save();

    const userAgent = request.headers.get("user-agent") || "";
    const token = await createAdminSession(String(user._id), ip, userAgent);

    try {
      await ActivityLog.create({
        actorId: user._id,
        actorEmail: user.email,
        actorRole: user.roleSlug,
        action: "LOGIN",
        module: "auth",
        summary: `Admin login: ${user.email}`,
        ipAddress: ip,
      });
    } catch {
      // Never block valid admin login if audit log insert fails transiently
    }

    const response = NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        roleSlug: user.roleSlug,
        roleName: user.roleName,
      },
    });
    attachSessionCookie(response, token, request);
    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
