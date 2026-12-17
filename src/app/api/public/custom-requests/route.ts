import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { CustomPackageRequest } from "@/models/pilgrimage";
import { customPackageSchema } from "@/lib/validation/schemas";
import { generateReferenceNumber } from "@/lib/utils";
import { sanitizeObject, stripHtml } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`custom-pkg:${ip}`, 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded. Please try again shortly." }, { status: 429 });
    }

    const raw = await request.json().catch(() => null);
    const parsed = customPackageSchema.safeParse(sanitizeObject(raw));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();
    const d = parsed.data;
    const referenceNumber = generateReferenceNumber(d.packageType === "hajj" ? "CHJ" : "CUM");

    const created = await CustomPackageRequest.create({
      referenceNumber,
      packageType: d.packageType,
      fullName: stripHtml(d.fullName),
      phone: stripHtml(d.phone),
      email: stripHtml(d.email || ""),
      groupType: d.groupType,
      travelMonth: stripHtml(d.travelMonth || ""),
      preferredDate: stripHtml(d.preferredDate || ""),
      durationDays: d.durationDays,
      adults: d.adults,
      children: d.children,
      makkahDistanceMeters: d.makkahDistanceMeters,
      madinahDistanceMeters: d.madinahDistanceMeters,
      hotelRating: stripHtml(d.hotelRating),
      roomSharing: stripHtml(d.roomSharing),
      foodPreference: stripHtml(d.foodPreference || ""),
      flightPreference: stripHtml(d.flightPreference || ""),
      additionalServices: d.additionalServices.map(stripHtml),
      additionalRequirements: stripHtml(d.additionalRequirements || ""),
      sourcePage: stripHtml(d.sourcePage || ""),
      status: "New",
    });

    return NextResponse.json(
      {
        referenceNumber: created.referenceNumber,
        requestId: String(created._id),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Custom package error:", err);
    return NextResponse.json({ error: "Failed to save custom package quote request." }, { status: 500 });
  }
}
