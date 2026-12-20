import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { BookingRequest } from "@/models/engagement";
import { UmrahGroup } from "@/models/finance";
import { bookingRequestSchema } from "@/lib/validation/schemas";
import { generateReferenceNumber } from "@/lib/utils";
import { sanitizeObject, stripHtml } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`booking:${ip}`, 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many booking requests. Please wait a moment." }, { status: 429 });
    }

    const raw = await request.json().catch(() => null);
    const parsed = bookingRequestSchema.safeParse(sanitizeObject(raw));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();
    const d = parsed.data;

    // Prevent confirmed booking attempts if all published departure groups for this Umrah package are Sold Out
    if (d.bookingType === "umrah" && d.itemSlug) {
      const publicGroups = await UmrahGroup.find({
        packageSlug: d.itemSlug,
        showAvailabilityPublicly: true,
        status: { $in: ["Active", "Sold Out"] },
      })
        .select("totalCapacity confirmedSeats status")
        .lean();

      if (publicGroups.length > 0) {
        const hasCapacity = publicGroups.some(
          (g) => g.status === "Active" && g.totalCapacity - g.confirmedSeats >= d.travelersCount
        );
        if (!hasCapacity) {
          return NextResponse.json(
            {
              error:
                "All published departures for this Umrah package are currently Sold Out. Please inquire via WhatsApp for next departures.",
            },
            { status: 409 }
          );
        }
      }
    }

    // Prevent accidental duplicate submission within 2 minutes
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const duplicate = await BookingRequest.findOne({
      phone: d.phone.trim(),
      itemTitle: d.itemTitle.trim(),
      bookingType: d.bookingType,
      createdAt: { $gte: twoMinutesAgo },
    }).lean();

    if (duplicate) {
      return NextResponse.json({
        referenceNumber: duplicate.referenceNumber,
        duplicatePrevented: true,
        bookingId: String(duplicate._id),
      });
    }

    const referenceNumber = generateReferenceNumber("BKG");
    const created = await BookingRequest.create({
      referenceNumber,
      bookingType: d.bookingType,
      itemId: d.itemId,
      itemSlug: d.itemSlug,
      itemTitle: stripHtml(d.itemTitle),
      customerName: stripHtml(d.customerName),
      phone: stripHtml(d.phone),
      email: stripHtml(d.email || ""),
      travelersCount: d.travelersCount,
      preferredDate: stripHtml(d.preferredDate || ""),
      notes: stripHtml(d.notes || ""),
      sourcePage: stripHtml(d.sourcePage || ""),
      locale: d.locale,
      status: "New",
    });

    return NextResponse.json(
      {
        referenceNumber: created.referenceNumber,
        bookingId: String(created._id),
        status: created.status,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Booking submission error:", err);
    return NextResponse.json({ error: "Failed to record booking request." }, { status: 500 });
  }
}
