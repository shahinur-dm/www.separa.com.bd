import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { hasPermission } from "@/lib/auth/permissions";
import { requireAdminApi } from "@/lib/auth/session";
import {
  ActivityLog,
  AirTicket,
  BookingRequest,
  CustomPackageRequest,
  EmployerDemand,
  FINANCIAL_SERVICE_CATEGORIES,
  FinancialInvoice,
  HajjPackage,
  HajjQuota,
  HajjRegistration,
  Inquiry,
  JobApplication,
  MediaAsset,
  MedicalService,
  OverseasJob,
  PaymentTransaction,
  TourPackage,
  UmrahGroup,
  UmrahGroupMember,
  UmrahPackage,
  WebsiteSettings,
} from "@/models";
import { isPersistentMongoDatabase } from "@/lib/finance/ledger";
import {
  computeDueAging,
  computeFlightRisk,
  getDhakaMonthBounds,
  getDhakaTodayBounds,
  paisaToBdt,
} from "@/lib/finance/money";

function resolvePeriodBounds(
  period: string,
  fromParam: string,
  toParam: string,
  now = new Date()
): { start: Date | null; end: Date | null } {
  const { start: todayStart, end: todayEnd } = getDhakaTodayBounds(now);
  if (period === "today") return { start: todayStart, end: todayEnd };
  if (period === "yesterday") {
    const yStart = new Date(todayStart.getTime() - 86400 * 1000);
    const yEnd = new Date(todayStart.getTime() - 1);
    return { start: yStart, end: yEnd };
  }
  if (period === "week") {
    return { start: new Date(todayStart.getTime() - 6 * 86400 * 1000), end: todayEnd };
  }
  if (period === "month") {
    return getDhakaMonthBounds(now);
  }
  if (period === "year") {
    const yr = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
    return { start: yr, end: todayEnd };
  }
  if (period === "custom" && (fromParam || toParam)) {
    const start = fromParam ? new Date(fromParam) : null;
    let end: Date | null = null;
    if (toParam) {
      end = new Date(toParam);
      end.setHours(23, 59, 59, 999);
    }
    return { start, end };
  }
  return { start: null, end: null };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await connectDB();
  const sp = request.nextUrl.searchParams;
  const period = sp.get("period") || "all";
  const fromDate = sp.get("fromDate") || "";
  const toDate = sp.get("toDate") || "";
  const requestedHajjYear = sp.get("hajjYear") || "";

  const settings = await WebsiteSettings.findOne({ key: "primary" })
    .select("whatsappClicksCount defaultHajjYear")
    .lean();
  const activeHajjYear = requestedHajjYear || settings?.defaultHajjYear || "2028";

  const now = new Date();
  const { start: periodStart, end: periodEnd } = resolvePeriodBounds(period, fromDate, toDate, now);
  const dateRangeFilter =
    periodStart || periodEnd
      ? {
          ...(periodStart ? { $gte: periodStart } : {}),
          ...(periodEnd ? { $lte: periodEnd } : {}),
        }
      : null;

  const [
    totalHajjPackages,
    totalUmrahPackages,
    totalTourPackages,
    activeJobListings,
    activeAirTickets,
    activeMedicalServices,
    newBookingRequests,
    newInquiries,
    totalJobApplications,
    totalEmployerDemands,
    pendingCustomQuotes,
    totalHajjRegistrations,
    totalMediaAssets,
    recentBookings,
    recentInquiries,
    recentActivities,
  ] = await Promise.all([
    HajjPackage.countDocuments(),
    UmrahPackage.countDocuments(),
    TourPackage.countDocuments(),
    OverseasJob.countDocuments({ isActive: true, isPublished: true }),
    AirTicket.countDocuments({ isPublished: true }),
    MedicalService.countDocuments({ isPublished: true }),
    BookingRequest.countDocuments({ status: "New" }),
    Inquiry.countDocuments({ status: "New" }),
    JobApplication.countDocuments(),
    EmployerDemand.countDocuments(),
    CustomPackageRequest.countDocuments({ status: "New" }),
    HajjRegistration.countDocuments(activeHajjYear ? { hajjYear: activeHajjYear } : {}),
    MediaAsset.countDocuments(),
    BookingRequest.find().sort({ createdAt: -1 }).limit(6).lean(),
    Inquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
  ]);

  const canViewFinance = hasPermission(auth.admin.permissions, "view_financial_dashboard");
  const canViewUmrah = hasPermission(auth.admin.permissions, "manage_umrah_groups");
  const isSuperAdmin = auth.admin.roleSlug === "super-admin";

  // Operational metrics
  const umrahGroupFilter: Record<string, unknown> = isSuperAdmin
    ? { status: { $ne: "Archived" } }
    : { status: { $nin: ["Inactive", "Archived"] } };

  const [hajjQuotaDoc, confirmedHajjCount, recentHajjRegs, umrahGroups, umrahMembersCount] =
    await Promise.all([
      HajjQuota.findOne({ hajjYear: activeHajjYear }).lean(),
      HajjRegistration.countDocuments({
        hajjYear: activeHajjYear,
        lifecycleStatus: { $in: ["Confirmed", "Completed"] },
      }),
      HajjRegistration.find(activeHajjYear ? { hajjYear: activeHajjYear } : {})
        .sort({ createdAt: -1 })
        .limit(6)
        .select("referenceNumber fullName hajjYear lifecycleStatus visaStatus agreedPricePaisa totalPaidPaisa outstandingPaisa createdAt")
        .lean(),
      canViewUmrah ? UmrahGroup.find(umrahGroupFilter).sort({ departureDate: 1 }).lean() : Promise.resolve([]),
      canViewUmrah ? UmrahGroupMember.countDocuments({ seatStatus: "Confirmed" }) : Promise.resolve(0),
    ]);

  const totalQuota = hajjQuotaDoc?.totalQuota ?? 150;
  const availableHajjQuota = Math.max(0, totalQuota - confirmedHajjCount);

  let activeUmrahGroups = 0;
  let totalUmrahSeats = 0;
  let bookedUmrahSeats = 0;
  for (const g of umrahGroups) {
    if (g.status === "Active") activeUmrahGroups += 1;
    totalUmrahSeats += g.totalCapacity;
    bookedUmrahSeats += g.confirmedSeats;
  }

  // Financial & Charts computation
  const { start: todayStart, end: todayEnd } = getDhakaTodayBounds(now);
  const { start: monthStart, end: monthEnd } = getDhakaMonthBounds(now);

  let financials = null;
  let charts = null;
  let operationalTables: Record<string, unknown[]> = {
    recentPayments: [],
    pendingInstallments: [],
    upcomingDeparturesWithDues: [],
    overdueCustomers: [],
    recentHajjRegistrations: recentHajjRegs,
    recentUmrahGroups: umrahGroups.slice(0, 6),
  };

  if (canViewFinance) {
    const invoiceFilter: Record<string, unknown> = {
      paymentStatus: { $ne: "Cancelled" },
      ...(dateRangeFilter ? { invoiceDate: dateRangeFilter } : {}),
    };
    const paymentFilter: Record<string, unknown> = {
      isReversed: false,
      ...(dateRangeFilter ? { paymentDate: dateRangeFilter } : {}),
    };

    const [
      allInvoices,
      validPayments,
      todayPayAgg,
      monthPayAgg,
      recentPayments,
      hajjAllInvoices,
      bookingsForTrend,
    ] = await Promise.all([
      FinancialInvoice.find(invoiceFilter).sort({ outstandingPaisa: -1 }).lean(),
      PaymentTransaction.find(paymentFilter).lean(),
      PaymentTransaction.aggregate([
        { $match: { isReversed: false, paymentDate: { $gte: todayStart, $lte: todayEnd } } },
        { $group: { _id: null, sum: { $sum: "$amountPaisa" } } },
      ]),
      PaymentTransaction.aggregate([
        { $match: { isReversed: false, paymentDate: { $gte: monthStart, $lte: monthEnd } } },
        { $group: { _id: null, sum: { $sum: "$amountPaisa" } } },
      ]),
      PaymentTransaction.find({ isReversed: false })
        .sort({ paymentDate: -1, createdAt: -1 })
        .limit(7)
        .lean(),
      FinancialInvoice.find({ serviceCategory: "Hajj", paymentStatus: { $ne: "Cancelled" } }).lean(),
      BookingRequest.find().sort({ createdAt: -1 }).limit(120).select("createdAt bookingType").lean(),
    ]);

    let totalBilledPaisa = 0;
    let totalCollectionPaisa = 0;
    let totalOutstandingPaisa = 0;
    let totalOverduePaisa = 0;
    let agentReceivablesPaisa = 0;
    let directPassengerReceivablesPaisa = 0;
    let upcomingFlightDuesPaisa = 0;

    const serviceMap = new Map<
      string,
      { name: string; billed: number; collected: number; outstanding: number; count: number }
    >();
    for (const c of FINANCIAL_SERVICE_CATEGORIES) {
      serviceMap.set(c, { name: c, billed: 0, collected: 0, outstanding: 0, count: 0 });
    }

    const upcomingDeparturesList: Array<Record<string, unknown>> = [];
    const overdueCustomersList: Array<Record<string, unknown>> = [];

    for (const inv of allInvoices) {
      totalBilledPaisa += inv.netBilledPaisa;
      totalCollectionPaisa += inv.netPaidPaisa;
      totalOutstandingPaisa += inv.outstandingPaisa;

      const sRow = serviceMap.get(inv.serviceCategory);
      if (sRow) {
        sRow.billed += inv.netBilledPaisa;
        sRow.collected += inv.netPaidPaisa;
        sRow.outstanding += inv.outstandingPaisa;
        if (inv.outstandingPaisa > 0) sRow.count += 1;
      }

      if (inv.outstandingPaisa > 0) {
        if (inv.responsiblePartyType === "Agent") {
          agentReceivablesPaisa += inv.outstandingPaisa;
        } else {
          directPassengerReceivablesPaisa += inv.outstandingPaisa;
        }

        const aging = computeDueAging(inv.dueDate, inv.outstandingPaisa, now);
        if (aging.isOverdue) {
          totalOverduePaisa += inv.outstandingPaisa;
          overdueCustomersList.push({
            _id: String(inv._id),
            invoiceNumber: inv.invoiceNumber,
            responsiblePartyName: inv.responsiblePartyName,
            serviceCategory: inv.serviceCategory,
            outstandingPaisa: inv.outstandingPaisa,
            dueDays: aging.dueDays,
            agingBucket: aging.agingBucket,
          });
        }

        const risk = computeFlightRisk(inv.flightDate, inv.travelStatus, inv.outstandingPaisa, now);
        if (risk.riskLevel !== "none") {
          upcomingFlightDuesPaisa += inv.outstandingPaisa;
          upcomingDeparturesList.push({
            _id: String(inv._id),
            invoiceNumber: inv.invoiceNumber,
            responsiblePartyName: inv.responsiblePartyName,
            serviceCategory: inv.serviceCategory,
            flightDate: inv.flightDate,
            outstandingPaisa: inv.outstandingPaisa,
            riskLevel: risk.riskLevel,
            hoursUntilDeparture: risk.hoursUntilDeparture,
          });
        }
      }
    }

    // Monthly Collection vs Outstanding Due (last 6 calendar months)
    const monthsSeries: Array<{
      key: string;
      month: string;
      collectionBdt: number;
      billedBdt: number;
      dueBdt: number;
      bookingsCount: number;
    }> = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
      monthsSeries.push({
        key,
        month: label,
        collectionBdt: 0,
        billedBdt: 0,
        dueBdt: 0,
        bookingsCount: 0,
      });
    }
    const monthLookup = new Map(monthsSeries.map((m) => [m.key, m]));
    for (const p of validPayments) {
      const d = new Date(p.paymentDate);
      const k = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const target = monthLookup.get(k);
      if (target) target.collectionBdt += paisaToBdt(p.amountPaisa);
    }
    for (const inv of allInvoices) {
      const d = new Date(inv.invoiceDate);
      const k = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const target = monthLookup.get(k);
      if (target) {
        target.billedBdt += paisaToBdt(inv.netBilledPaisa);
        target.dueBdt += paisaToBdt(inv.outstandingPaisa);
      }
    }
    for (const b of bookingsForTrend) {
      const d = new Date((b as unknown as { createdAt: Date }).createdAt || now);
      const k = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const target = monthLookup.get(k);
      if (target) target.bookingsCount += 1;
    }

    const hajjContracted = hajjAllInvoices.reduce((s, r) => s + r.netBilledPaisa, 0);
    const hajjCollected = hajjAllInvoices.reduce((s, r) => s + r.netPaidPaisa, 0);
    const hajjDue = hajjAllInvoices.reduce((s, r) => s + r.outstandingPaisa, 0);

    const pendingInstallments = allInvoices
      .filter((i) => i.serviceCategory === "Hajj" && i.outstandingPaisa > 0)
      .slice(0, 6)
      .map((i) => ({
        _id: String(i._id),
        hajjRegistrationId: i.hajjRegistrationId ? String(i.hajjRegistrationId) : null,
        invoiceNumber: i.invoiceNumber,
        responsiblePartyName: i.responsiblePartyName,
        netBilledPaisa: i.netBilledPaisa,
        netPaidPaisa: i.netPaidPaisa,
        outstandingPaisa: i.outstandingPaisa,
        dueDate: i.dueDate,
      }));

    financials = {
      totalBilledPaisa,
      totalCollectionPaisa,
      totalOutstandingPaisa,
      todaysCollectionPaisa: todayPayAgg[0]?.sum || 0,
      monthlyCollectionPaisa: monthPayAgg[0]?.sum || 0,
      totalOverduePaisa,
      agentReceivablesPaisa,
      directPassengerReceivablesPaisa,
      upcomingFlightDuesPaisa,
      serviceCounts: {
        visaProcessing: serviceMap.get("Visa Processing")?.count || 0,
        ticket: serviceMap.get("Ticket")?.count || 0,
        medical: serviceMap.get("Medical")?.count || 0,
        visitVisa: serviceMap.get("Visit Visa")?.count || 0,
      },
    };

    charts = {
      monthlyCollectionVsDue: monthsSeries,
      serviceWiseDue: Array.from(serviceMap.values()).map((r) => ({
        name: r.name,
        outstandingBdt: paisaToBdt(r.outstanding),
        billedBdt: paisaToBdt(r.billed),
        collectedBdt: paisaToBdt(r.collected),
        unpaidCount: r.count,
      })),
      hajjInstallmentProgress: [
        { name: "Collected", valueBdt: paisaToBdt(hajjCollected), color: "#10B981" },
        { name: "Remaining Due", valueBdt: paisaToBdt(hajjDue), color: "#EF4444" },
      ],
      hajjProgressSummary: {
        contractedPaisa: hajjContracted,
        collectedPaisa: hajjCollected,
        duePaisa: hajjDue,
        pct: hajjContracted > 0 ? Math.round((hajjCollected / hajjContracted) * 1000) / 10 : 0,
      },
      umrahSeatOccupancy: umrahGroups.slice(0, 8).map((g) => ({
        name: g.groupCode,
        groupName: g.groupName,
        booked: g.confirmedSeats,
        available: Math.max(0, g.totalCapacity - g.confirmedSeats),
        capacity: g.totalCapacity,
      })),
      bookingTrends: monthsSeries.map((m) => ({
        month: m.month,
        bookings: m.bookingsCount,
      })),
      serviceBillingVsCollection: Array.from(serviceMap.values()).map((r) => ({
        service: r.name,
        billedBdt: paisaToBdt(r.billed),
        collectedBdt: paisaToBdt(r.collected),
        dueBdt: paisaToBdt(r.outstanding),
      })),
    };

    operationalTables = {
      recentPayments,
      pendingInstallments,
      upcomingDeparturesWithDues: upcomingDeparturesList.slice(0, 7),
      overdueCustomers: overdueCustomersList.slice(0, 7),
      recentHajjRegistrations: recentHajjRegs,
      recentUmrahGroups: umrahGroups.slice(0, 6),
    };
  }

  return NextResponse.json({
    isPersistentDb: isPersistentMongoDatabase(),
    canViewFinance,
    stats: {
      totalHajjPackages,
      totalUmrahPackages,
      totalTourPackages,
      activeJobListings,
      activeAirTickets,
      activeMedicalServices,
      newBookingRequests,
      newInquiries,
      totalJobApplications,
      totalEmployerDemands,
      pendingCustomQuotes,
      totalHajjRegistrations,
      confirmedHajjRegistrations: confirmedHajjCount,
      totalHajjQuota: totalQuota,
      availableHajjQuota,
      activeUmrahGroups,
      totalUmrahPassengers: umrahMembersCount,
      totalUmrahSeats,
      bookedUmrahSeats,
      availableUmrahSeats: Math.max(0, totalUmrahSeats - bookedUmrahSeats),
      totalMediaAssets,
      whatsappClicksCount: settings?.whatsappClicksCount || 0,
      defaultHajjYear: activeHajjYear,
    },
    financials,
    charts,
    operationalTables,
    recentBookings,
    recentInquiries,
    recentActivities,
  });
}
