import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import {
  FinancialInvoice,
  UmrahGroup,
  UmrahPackage,
  UMRAH_GROUP_STATUSES,
  type UmrahGroupStatus,
} from "@/models";
import { bdtToPaisa } from "@/lib/finance/money";
import { escapeRegex, sanitizeObject } from "@/lib/security/crypto";

function generateGroupCode(name: string, travelMonth?: string): string {
  const yr = new Date().getFullYear();
  const token = (travelMonth || name || "GRP")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 4)
    .toUpperCase() || "GRP";
  const rand = Math.floor(100 + Math.random() * 900);
  return `UMR-${yr}-${token}-${rand}`;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("manage_umrah_groups");
  if (!auth.ok) return auth.response;

  await connectDB();
  const isSuperAdmin = auth.admin.roleSlug === "super-admin";
  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const statusFilter = sp.get("status") || "";
  const packageSlug = sp.get("packageSlug") || "";

  // Enforce strict API-level access control for Inactive and Archived groups
  if (!isSuperAdmin && (statusFilter === "Inactive" || statusFilter === "Archived")) {
    return NextResponse.json(
      { error: "Only Super Admin can access inactive or archived Umrah groups." },
      { status: 403 }
    );
  }

  const filter: Record<string, unknown> = {};
  if (!isSuperAdmin) {
    filter.status = { $nin: ["Inactive", "Archived"] };
  } else if (statusFilter) {
    filter.status = statusFilter;
  }

  if (packageSlug) filter.packageSlug = packageSlug;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ groupCode: rx }, { groupName: rx }, { airline: rx }, { packageTitle: rx }];
  }

  const groups = await UmrahGroup.find(filter).sort({ departureDate: 1, createdAt: -1 }).lean();

  // Compute live financial billed/collected/outstanding per group from central FinancialInvoice collection
  const groupIds = groups.map((g) => g._id);
  const invAgg = await FinancialInvoice.aggregate([
    {
      $match: {
        umrahGroupId: { $in: groupIds },
        paymentStatus: { $ne: "Cancelled" },
      },
    },
    {
      $group: {
        _id: "$umrahGroupId",
        totalBilledPaisa: { $sum: "$netBilledPaisa" },
        totalCollectedPaisa: { $sum: "$netPaidPaisa" },
        totalOutstandingPaisa: { $sum: "$outstandingPaisa" },
      },
    },
  ]);

  const invMap = new Map(invAgg.map((r) => [String(r._id), r]));

  let activeGroupsCount = 0;
  let totalScheduledSeats = 0;
  let totalBookedSeats = 0;
  let totalBilledPaisa = 0;
  let totalCollectedPaisa = 0;
  let totalOutstandingPaisa = 0;

  const items = groups.map((g) => {
    const fin = invMap.get(String(g._id));
    const billed = fin?.totalBilledPaisa || 0;
    const collected = fin?.totalCollectedPaisa || 0;
    const outstanding = fin?.totalOutstandingPaisa || 0;
    const availableSeats = Math.max(0, g.totalCapacity - g.confirmedSeats);
    const occupancyPct =
      g.totalCapacity > 0 ? Math.min(100, Math.round((g.confirmedSeats / g.totalCapacity) * 1000) / 10) : 0;

    if (g.status === "Active") activeGroupsCount += 1;
    if (g.status !== "Archived") {
      totalScheduledSeats += g.totalCapacity;
      totalBookedSeats += g.confirmedSeats;
    }
    totalBilledPaisa += billed;
    totalCollectedPaisa += collected;
    totalOutstandingPaisa += outstanding;

    return {
      ...g,
      _id: String(g._id),
      availableSeats,
      occupancyPct,
      totalBilledPaisa: billed,
      totalCollectedPaisa: collected,
      totalOutstandingPaisa: outstanding,
    };
  });

  const packages = await UmrahPackage.find()
    .select("title slug travelMonth durationDays airline makkahHotel madinahHotel price")
    .sort({ displayOrder: 1 })
    .lean();

  return NextResponse.json({
    isSuperAdmin,
    summary: {
      totalGroups: items.length,
      activeGroups: activeGroupsCount,
      totalScheduledSeats,
      totalBookedSeats,
      availableSeats: Math.max(0, totalScheduledSeats - totalBookedSeats),
      occupancyPct:
        totalScheduledSeats > 0
          ? Math.round((totalBookedSeats / totalScheduledSeats) * 1000) / 10
          : 0,
      totalBilledPaisa,
      totalCollectedPaisa,
      totalOutstandingPaisa,
    },
    items,
    packages,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("manage_umrah_groups");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const clean = sanitizeObject(raw as Record<string, unknown>);

  await connectDB();

  // Optional duplicate configuration (without copying passengers!)
  if (clean.cloneFromGroupId) {
    const src = await UmrahGroup.findById(String(clean.cloneFromGroupId)).lean();
    if (!src) return NextResponse.json({ error: "Source group not found." }, { status: 404 });
    if ((src.status === "Inactive" || src.status === "Archived") && auth.admin.roleSlug !== "super-admin") {
      return NextResponse.json({ error: "Unauthorized to duplicate inactive/archived group." }, { status: 403 });
    }

    const cloned = await UmrahGroup.create({
      groupCode: generateGroupCode(`${src.groupName}-COPY`, src.travelMonth),
      groupName: `${src.groupName} (Copy)`,
      packageId: src.packageId || null,
      packageSlug: src.packageSlug,
      packageTitle: src.packageTitle,
      travelMonth: src.travelMonth,
      departureDate: src.departureDate,
      returnDate: src.returnDate,
      durationDays: src.durationDays,
      airline: src.airline,
      flightNumber: src.flightNumber,
      departureRoute: src.departureRoute,
      returnRoute: src.returnRoute,
      makkahHotel: src.makkahHotel,
      madinahHotel: src.madinahHotel,
      hotelDistance: src.hotelDistance,
      roomSharing: src.roomSharing,
      pricePerPassengerPaisa: src.pricePerPassengerPaisa,
      totalCapacity: src.totalCapacity,
      confirmedSeats: 0,
      status: "Active",
      showAvailabilityPublicly: false,
      internalNotes: src.internalNotes,
      createdByEmail: auth.admin.email,
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "DUPLICATE_UMRAH_GROUP",
      module: "umrah-groups",
      targetId: String(cloned._id),
      summary: `Duplicated Umrah Group ${src.groupCode} -> ${cloned.groupCode}`,
      ipAddress: auth.ip,
    });

    return NextResponse.json({ item: cloned }, { status: 201 });
  }

  const groupName = String(clean.groupName || "").trim();
  const totalCapacity = Math.max(1, Math.round(Number(clean.totalCapacity || 40)));
  if (!groupName) {
    return NextResponse.json({ error: "Group name is required." }, { status: 400 });
  }

  let pkgDoc = null;
  if (clean.packageSlug) {
    pkgDoc = await UmrahPackage.findOne({ slug: String(clean.packageSlug) }).lean();
  }

  const requestedStatus = String(clean.status || "Active") as UmrahGroupStatus;
  if (!UMRAH_GROUP_STATUSES.includes(requestedStatus)) {
    return NextResponse.json({ error: "Invalid group status." }, { status: 400 });
  }
  if ((requestedStatus === "Inactive" || requestedStatus === "Archived") && auth.admin.roleSlug !== "super-admin") {
    return NextResponse.json({ error: "Only Super Admin can create inactive or archived groups." }, { status: 403 });
  }

  const priceBdt = Number(clean.pricePerPassengerBdt ?? pkgDoc?.price ?? 0);
  const groupCode = String(clean.groupCode || generateGroupCode(groupName, String(clean.travelMonth || "")))
    .trim()
    .toUpperCase();

  const created = await UmrahGroup.create({
    groupCode,
    groupName,
    packageId: pkgDoc?._id || null,
    packageSlug: pkgDoc?.slug || String(clean.packageSlug || ""),
    packageTitle: pkgDoc?.title?.en || String(clean.packageTitle || ""),
    travelMonth: String(clean.travelMonth || pkgDoc?.travelMonth?.en || ""),
    departureDate: clean.departureDate ? new Date(String(clean.departureDate)) : pkgDoc?.departureDate || null,
    returnDate: clean.returnDate ? new Date(String(clean.returnDate)) : pkgDoc?.returnDate || null,
    durationDays: Math.max(1, Number(clean.durationDays || pkgDoc?.durationDays || 14)),
    airline: String(clean.airline || pkgDoc?.airline?.en || ""),
    flightNumber: String(clean.flightNumber || ""),
    departureRoute: String(clean.departureRoute || "DAC - JED"),
    returnRoute: String(clean.returnRoute || "MED - DAC"),
    makkahHotel: String(clean.makkahHotel || pkgDoc?.makkahHotel?.en || ""),
    madinahHotel: String(clean.madinahHotel || pkgDoc?.madinahHotel?.en || ""),
    hotelDistance: String(
      clean.hotelDistance || (pkgDoc ? `Makkah ${pkgDoc.makkahDistanceMeters}m / Madinah ${pkgDoc.madinahDistanceMeters}m` : "")
    ),
    roomSharing: String(clean.roomSharing || "Quad"),
    pricePerPassengerPaisa: bdtToPaisa(priceBdt),
    totalCapacity,
    confirmedSeats: 0,
    status: requestedStatus,
    showAvailabilityPublicly: clean.showAvailabilityPublicly === true,
    internalNotes: String(clean.internalNotes || ""),
    createdByEmail: auth.admin.email,
  });

  await logAdminActivity({
    admin: auth.admin,
    action: "CREATE_UMRAH_GROUP",
    module: "umrah-groups",
    targetId: String(created._id),
    summary: `Created Umrah Group ${created.groupCode} (${created.totalCapacity} seats)`,
    ipAddress: auth.ip,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
