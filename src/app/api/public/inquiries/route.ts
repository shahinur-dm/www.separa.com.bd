import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Inquiry } from "@/models/engagement";
import { contactInquirySchema } from "@/lib/validation/schemas";
import { generateReferenceNumber } from "@/lib/utils";
import { sanitizeObject, stripHtml } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`inquiry:${ip}`, 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many messages. Please wait before sending again." }, { status: 429 });
    }

    const raw = await request.json().catch(() => null);
    const parsed = contactInquirySchema.safeParse(sanitizeObject(raw));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    await connectDB();
    const d = parsed.data;
    const referenceNumber = generateReferenceNumber("INQ");

    const created = await Inquiry.create({
      referenceNumber,
      subject: stripHtml(d.subject || "General Inquiry"),
      name: stripHtml(d.name),
      phone: stripHtml(d.phone),
      email: stripHtml(d.email || ""),
      message: stripHtml(d.message),
      serviceInterest: stripHtml(d.serviceInterest || "General"),
      sourcePage: stripHtml(d.sourcePage || "/contact"),
      locale: d.locale,
      status: "New",
    });

    return NextResponse.json(
      {
        referenceNumber: created.referenceNumber,
        inquiryId: String(created._id),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Inquiry error:", err);
    return NextResponse.json({ error: "Failed to submit contact inquiry." }, { status: 500 });
  }
}
