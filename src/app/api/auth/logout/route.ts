import { NextResponse } from "next/server";
import { clearSessionCookie, getAdminSession, logAdminActivity, revokeCurrentSession } from "@/lib/auth/session";

export async function POST() {
  const admin = await getAdminSession();
  if (admin) {
    await logAdminActivity({
      admin,
      action: "LOGOUT",
      module: "auth",
      summary: `Admin logout: ${admin.email}`,
    });
  }
  await revokeCurrentSession();
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
