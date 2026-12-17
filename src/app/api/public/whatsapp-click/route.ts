import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { WebsiteSettings } from "@/models/site";

/**
 * Records aggregate WhatsApp CTA click count without storing sensitive message contents
 * and without recording a click as a confirmed booking (per Requirement Section 21).
 */
export async function POST() {
  try {
    await connectDB();
    await WebsiteSettings.updateOne({ key: "primary" }, { $inc: { whatsappClicksCount: 1 } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
