import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { WebsiteSettings } from "@/models/site";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { sanitizeObject } from "@/lib/security/crypto";
import { triggerRevalidate } from "@/lib/api/admin-resources";

export async function GET() {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await connectDB();
  const settings = await WebsiteSettings.findOne({ key: "primary" }).lean();
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi("manage_settings");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  delete clean._id;
  delete clean.key;
  delete clean.whatsappClicksCount;
  delete clean.customFaviconEnabled;
  delete clean.faviconVersion;

  await connectDB();
  const updated = await WebsiteSettings.findOneAndUpdate(
    { key: "primary" },
    { $set: clean },
    { new: true, upsert: true }
  );

  await logAdminActivity({
    admin: auth.admin,
    action: "UPDATE_SETTINGS",
    module: "settings",
    summary: "Updated website & contact settings",
    ipAddress: auth.ip,
  });
  triggerRevalidate(["/en", "/bn", "/en/contact", "/bn/contact", "/en/hajj", "/bn/hajj"]);

  return NextResponse.json({ settings: updated });
}
