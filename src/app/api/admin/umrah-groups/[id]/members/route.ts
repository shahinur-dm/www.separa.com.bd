import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import {
  UmrahGroup,
  UmrahGroupMember,
  MEMBER_SEAT_STATUSES,
  MEMBER_VISA_STATUSES,
  type MemberSeatStatus,
  type MemberVisaStatus,
  type PaymentMethod,
} from "@/models";
import { addMemberToUmrahGroup, cancelUmrahGroupMember } from "@/lib/finance/umrah-groups";
import { bdtToPaisa } from "@/lib/finance/money";
import { sanitizeObject } from "@/lib/security/crypto";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("manage_umrah_groups");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid member payload." }, { status: 400 });
  }
  const clean = sanitizeObject(raw as Record<string, unknown>);

  const fullName = String(clean.fullName || "").trim();
  const phone = String(clean.phone || "").trim();
  if (!fullName || !phone) {
    return NextResponse.json({ error: "Passenger full name and phone number are required." }, { status: 400 });
  }

  try {
    await connectDB();
    const existingGroup = await UmrahGroup.findById(id).lean();
    if (!existingGroup) {
      return NextResponse.json({ error: "Umrah group not found." }, { status: 404 });
    }

    const agreedBdt = Number(clean.agreedPriceBdt ?? existingGroup.pricePerPassengerPaisa / 100);
    const initialPaidBdt = Number(clean.initialPaidBdt || 0);

    const res = await addMemberToUmrahGroup(
      {
        groupId: id,
        fullName,
        passportNumber: String(clean.passportNumber || ""),
        phone,
        email: String(clean.email || ""),
        responsiblePartyType:
          clean.responsiblePartyType === "Agent" ? "Agent" : "Direct Passenger",
        agentId: clean.agentId ? String(clean.agentId) : null,
        packageClass: String(clean.packageClass || `${existingGroup.roomSharing} Sharing`),
        roomSharing: String(clean.roomSharing || existingGroup.roomSharing || "Quad"),
        agreedPricePaisa: bdtToPaisa(agreedBdt),
        initialPaidPaisa: initialPaidBdt > 0 ? bdtToPaisa(initialPaidBdt) : 0,
        paymentMethod: (String(clean.paymentMethod || "Cash") as PaymentMethod),
        dueDate: clean.dueDate ? new Date(String(clean.dueDate)) : null,
        visaStatus: MEMBER_VISA_STATUSES.includes(clean.visaStatus as MemberVisaStatus)
          ? (clean.visaStatus as MemberVisaStatus)
          : "Pending",
        seatStatus: MEMBER_SEAT_STATUSES.includes(clean.seatStatus as MemberSeatStatus)
          ? (clean.seatStatus as MemberSeatStatus)
          : "Confirmed",
        notes: String(clean.notes || ""),
        idempotencyKey: clean.idempotencyKey ? String(clean.idempotencyKey) : undefined,
      },
      { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email }
    );

    await logAdminActivity({
      admin: auth.admin,
      action: "ALLOCATE_UMRAH_SEAT",
      module: "umrah-groups",
      targetId: id,
      summary: `Allocated ${res.member.seatStatus} seat for ${fullName} in ${res.group.groupCode} (${res.group.confirmedSeats}/${res.group.totalCapacity})`,
      ipAddress: auth.ip,
    });

    return NextResponse.json(res, { status: 201 });
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode || 400;
    const msg = err instanceof Error ? err.message : "Failed to add group member.";
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("manage_umrah_groups");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const clean = sanitizeObject(raw as Record<string, unknown>);
  const memberId = String(clean.memberId || "");
  if (!memberId) {
    return NextResponse.json({ error: "memberId is required." }, { status: 400 });
  }

  try {
    await connectDB();

    if (clean.action === "cancel" || clean.seatStatus === "Cancelled") {
      const res = await cancelUmrahGroupMember(memberId, {
        userId: auth.admin.userId,
        name: auth.admin.name,
        email: auth.admin.email,
      });

      await logAdminActivity({
        admin: auth.admin,
        action: "CANCEL_UMRAH_MEMBER",
        module: "umrah-groups",
        targetId: id,
        summary: `Cancelled member ${res.member.fullName} in ${res.group.groupCode} (seat released: ${res.releasedSeat})`,
        ipAddress: auth.ip,
      });
      return NextResponse.json(res);
    }

    const updates: Record<string, unknown> = {};
    if (clean.visaStatus && MEMBER_VISA_STATUSES.includes(clean.visaStatus as MemberVisaStatus)) {
      updates.visaStatus = clean.visaStatus;
    }
    if (clean.roomSharing) updates.roomSharing = String(clean.roomSharing);
    if (clean.notes !== undefined) updates.notes = String(clean.notes);

    const updated = await UmrahGroupMember.findOneAndUpdate(
      { _id: memberId, groupId: id },
      { $set: updates },
      { new: true }
    );
    if (!updated) {
      return NextResponse.json({ error: "Member not found in group." }, { status: 404 });
    }

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE_UMRAH_MEMBER",
      module: "umrah-groups",
      targetId: id,
      summary: `Updated member ${updated.fullName} (${updated.visaStatus})`,
      ipAddress: auth.ip,
    });

    return NextResponse.json({ member: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update group member.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
