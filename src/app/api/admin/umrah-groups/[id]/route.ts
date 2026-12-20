import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { hasPermission } from "@/lib/auth/permissions";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import {
  ActivityLog,
  Agent,
  FinancialInvoice,
  UmrahGroup,
  UmrahGroupMember,
  UMRAH_GROUP_STATUSES,
  type UmrahGroupStatus,
} from "@/models";
import { bdtToPaisa } from "@/lib/finance/money";
import { sanitizeObject } from "@/lib/security/crypto";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("manage_umrah_groups");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await connectDB();

  const group = await UmrahGroup.findById(id).lean();
  if (!group) {
    return NextResponse.json({ error: "Umrah group not found." }, { status: 404 });
  }

  const isSuperAdmin = auth.admin.roleSlug === "super-admin";
  if ((group.status === "Inactive" || group.status === "Archived") && !isSuperAdmin) {
    return NextResponse.json(
      { error: "Forbidden: Inactive and archived Umrah groups are restricted to Super Admin." },
      { status: 403 }
    );
  }

  const canViewPassport = hasPermission(auth.admin.permissions, "view_passenger_documents");

  const [membersRaw, invoices, agents, auditLogs] = await Promise.all([
    UmrahGroupMember.find({ groupId: group._id })
      .populate("invoiceId", "invoiceNumber netBilledPaisa netPaidPaisa outstandingPaisa paymentStatus")
      .sort({ createdAt: -1 })
      .lean(),
    FinancialInvoice.find({ umrahGroupId: group._id, paymentStatus: { $ne: "Cancelled" } }).lean(),
    Agent.find({ isActive: true }).select("name agentCode phone").sort({ name: 1 }).lean(),
    ActivityLog.find({ targetId: String(group._id) }).sort({ createdAt: -1 }).limit(30).lean(),
  ]);

  let totalInvoicedPaisa = 0;
  let totalCollectedPaisa = 0;
  let totalOutstandingPaisa = 0;
  const agentCollectionMap = new Map<
    string,
    { agentName: string; totalBilledPaisa: number; totalCollectedPaisa: number; totalOutstandingPaisa: number; count: number }
  >();

  for (const inv of invoices) {
    totalInvoicedPaisa += inv.netBilledPaisa;
    totalCollectedPaisa += inv.netPaidPaisa;
    totalOutstandingPaisa += inv.outstandingPaisa;

    if (inv.responsiblePartyType === "Agent") {
      const k = String(inv.agentId || inv.responsiblePartyName);
      const entry = agentCollectionMap.get(k) || {
        agentName: inv.responsiblePartyName,
        totalBilledPaisa: 0,
        totalCollectedPaisa: 0,
        totalOutstandingPaisa: 0,
        count: 0,
      };
      entry.totalBilledPaisa += inv.netBilledPaisa;
      entry.totalCollectedPaisa += inv.netPaidPaisa;
      entry.totalOutstandingPaisa += inv.outstandingPaisa;
      entry.count += 1;
      agentCollectionMap.set(k, entry);
    }
  }

  const members = membersRaw.map((m) => {
    const inv = m.invoiceId as unknown as {
      _id?: string;
      invoiceNumber?: string;
      netBilledPaisa?: number;
      netPaidPaisa?: number;
      outstandingPaisa?: number;
      paymentStatus?: string;
    } | null;
    const agreed = inv?.netBilledPaisa ?? m.agreedPricePaisa;
    const paid = inv?.netPaidPaisa ?? m.paidPaisa;
    const due = inv?.outstandingPaisa ?? m.outstandingPaisa;

    return {
      ...m,
      _id: String(m._id),
      groupId: String(m.groupId),
      agentId: m.agentId ? String(m.agentId) : null,
      invoiceId: inv?._id ? String(inv._id) : null,
      invoiceNumber: inv?.invoiceNumber || "",
      agreedPricePaisa: agreed,
      paidPaisa: paid,
      outstandingPaisa: due,
      paymentStatus:
        m.seatStatus === "Cancelled" && paid === 0
          ? "Cancelled"
          : inv?.paymentStatus || (due === 0 ? "Paid" : paid > 0 ? "Partially Paid" : "Unpaid"),
      passportDisplay: canViewPassport ? m.passportNumber || m.passportMasked : m.passportMasked,
    };
  });

  const confirmedMembersCount = members.filter((m) => m.seatStatus === "Confirmed").length;
  const bookedSeats = group.confirmedSeats;
  const availableSeats = Math.max(0, group.totalCapacity - bookedSeats);
  const occupancyPct =
    group.totalCapacity > 0 ? Math.min(100, Math.round((bookedSeats / group.totalCapacity) * 1000) / 10) : 0;

  return NextResponse.json({
    isSuperAdmin,
    group: {
      ...group,
      _id: String(group._id),
      bookedSeats,
      confirmedMembersCount,
      availableSeats,
      occupancyPct,
    },
    financialSummary: {
      totalInvoicedPaisa,
      totalCollectedPaisa,
      totalOutstandingPaisa,
      collectionPct:
        totalInvoicedPaisa > 0 ? Math.round((totalCollectedPaisa / totalInvoicedPaisa) * 1000) / 10 : 0,
      hasExpenseRecords:
        (group.expenseRecords && group.expenseRecords.length > 0) ||
        group.recordedExpensesPaisa !== null,
      recordedExpensesPaisa: group.recordedExpensesPaisa,
      agentBreakdown: Array.from(agentCollectionMap.values()),
    },
    members,
    agents,
    auditLogs,
  });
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
  const isSuperAdmin = auth.admin.roleSlug === "super-admin";

  await connectDB();
  const group = await UmrahGroup.findById(id);
  if (!group) {
    return NextResponse.json({ error: "Umrah group not found." }, { status: 404 });
  }
  if ((group.status === "Inactive" || group.status === "Archived") && !isSuperAdmin) {
    return NextResponse.json(
      { error: "Only Super Admin can modify inactive or archived groups." },
      { status: 403 }
    );
  }

  const updates: Record<string, unknown> = {};
  if (clean.status !== undefined) {
    const nextStatus = String(clean.status) as UmrahGroupStatus;
    if (!UMRAH_GROUP_STATUSES.includes(nextStatus)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    if ((nextStatus === "Inactive" || nextStatus === "Archived") && !isSuperAdmin) {
      return NextResponse.json(
        { error: "Only Super Admin can set a group Inactive or Archived." },
        { status: 403 }
      );
    }
    if (nextStatus === "Active" && group.confirmedSeats >= group.totalCapacity) {
      updates.status = "Sold Out";
    } else {
      updates.status = nextStatus;
    }
  }

  if (clean.totalCapacity !== undefined) {
    const newCap = Math.max(1, Math.round(Number(clean.totalCapacity)));
    if (newCap < group.confirmedSeats) {
      return NextResponse.json(
        { error: `Capacity (${newCap}) cannot be less than confirmed seats (${group.confirmedSeats}).` },
        { status: 400 }
      );
    }
    updates.totalCapacity = newCap;
    if (newCap === group.confirmedSeats && group.status === "Active") {
      updates.status = "Sold Out";
    } else if (newCap > group.confirmedSeats && group.status === "Sold Out") {
      updates.status = "Active";
    }
  }

  if (clean.groupName !== undefined) updates.groupName = String(clean.groupName).trim();
  if (clean.travelMonth !== undefined) updates.travelMonth = String(clean.travelMonth).trim();
  if (clean.departureDate !== undefined) {
    updates.departureDate = clean.departureDate ? new Date(String(clean.departureDate)) : null;
  }
  if (clean.returnDate !== undefined) {
    updates.returnDate = clean.returnDate ? new Date(String(clean.returnDate)) : null;
  }
  if (clean.airline !== undefined) updates.airline = String(clean.airline).trim();
  if (clean.flightNumber !== undefined) updates.flightNumber = String(clean.flightNumber).trim();
  if (clean.departureRoute !== undefined) updates.departureRoute = String(clean.departureRoute).trim();
  if (clean.returnRoute !== undefined) updates.returnRoute = String(clean.returnRoute).trim();
  if (clean.makkahHotel !== undefined) updates.makkahHotel = String(clean.makkahHotel).trim();
  if (clean.madinahHotel !== undefined) updates.madinahHotel = String(clean.madinahHotel).trim();
  if (clean.hotelDistance !== undefined) updates.hotelDistance = String(clean.hotelDistance).trim();
  if (clean.roomSharing !== undefined) updates.roomSharing = String(clean.roomSharing).trim();
  if (clean.pricePerPassengerBdt !== undefined) {
    updates.pricePerPassengerPaisa = bdtToPaisa(Number(clean.pricePerPassengerBdt));
  }
  if (clean.showAvailabilityPublicly !== undefined) {
    updates.showAvailabilityPublicly = Boolean(clean.showAvailabilityPublicly);
  }
  if (clean.internalNotes !== undefined) updates.internalNotes = String(clean.internalNotes);

  if (clean.addExpense && typeof clean.addExpense === "object") {
    const exp = clean.addExpense as { title?: string; category?: string; amountBdt?: number; notes?: string };
    const amtPaisa = bdtToPaisa(Number(exp.amountBdt || 0));
    if (exp.title && amtPaisa > 0) {
      await UmrahGroup.updateOne(
        { _id: id },
        {
          $push: {
            expenseRecords: {
              title: String(exp.title).trim(),
              category: String(exp.category || "Operational"),
              amountPaisa: amtPaisa,
              recordedAt: new Date(),
              notes: String(exp.notes || ""),
            },
          },
          $set: {
            recordedExpensesPaisa: (group.recordedExpensesPaisa || 0) + amtPaisa,
          },
        }
      );
    }
  }

  const updated =
    Object.keys(updates).length > 0
      ? await UmrahGroup.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean()
      : await UmrahGroup.findById(id).lean();

  await logAdminActivity({
    admin: auth.admin,
    action: "UPDATE_UMRAH_GROUP",
    module: "umrah-groups",
    targetId: id,
    summary: `Updated Umrah Group ${group.groupCode}`,
    ipAddress: auth.ip,
  });

  return NextResponse.json({ group: updated });
}
