import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { hasPermission } from "@/lib/auth/permissions";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import {
  Agent,
  FINANCIAL_SERVICE_CATEGORIES,
  FinancialInvoice,
  type FinancialServiceCategory,
  type PartyType,
} from "@/models";
import { createFinancialInvoice, isPersistentMongoDatabase, upsertCustomerPassenger } from "@/lib/finance/ledger";
import { bdtToPaisa, computeDueAging, computeFlightRisk } from "@/lib/finance/money";
import { escapeRegex, sanitizeObject } from "@/lib/security/crypto";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("view_master_due_list");
  if (!auth.ok) return auth.response;

  await connectDB();
  const canViewPassport = hasPermission(auth.admin.permissions, "view_passenger_documents");
  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const serviceCategory = sp.get("serviceCategory") || "";
  const partyType = sp.get("partyType") || "";
  const agentId = sp.get("agentId") || "";
  const paymentStatus = sp.get("paymentStatus") || "";
  const dueState = sp.get("dueState") || "";
  const agingFilter = sp.get("agingBucket") || "";
  const fromDate = sp.get("fromDate") || "";
  const toDate = sp.get("toDate") || "";
  const minDueBdt = sp.get("minDueBdt") ? Number(sp.get("minDueBdt")) : null;
  const maxDueBdt = sp.get("maxDueBdt") ? Number(sp.get("maxDueBdt")) : null;
  const groupBy = sp.get("groupBy") || "";
  const sortBy = sp.get("sortBy") || "outstanding";
  const sortDir = sp.get("sortDir") === "asc" ? 1 : -1;
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(200, Math.max(1, Number(sp.get("limit") || 25)));

  const now = new Date();
  const next72h = new Date(now.getTime() + 72 * 3600 * 1000);
  const next7d = new Date(now.getTime() + 7 * 86400 * 1000);

  // Global summary metrics across ALL non-cancelled invoices (calculated dynamically from MongoDB)
  const allNonCancelled = await FinancialInvoice.find({ paymentStatus: { $ne: "Cancelled" } })
    .populate("agentId", "name companyName agentCode phone")
    .lean();

  const categoryTotalsMap = new Map<
    FinancialServiceCategory,
    {
      serviceCategory: FinancialServiceCategory;
      totalBilledPaisa: number;
      totalCollectedPaisa: number;
      totalOutstandingPaisa: number;
      unpaidInvoicesCount: number;
      partiesSet: Set<string>;
    }
  >();

  for (const cat of FINANCIAL_SERVICE_CATEGORIES) {
    categoryTotalsMap.set(cat, {
      serviceCategory: cat,
      totalBilledPaisa: 0,
      totalCollectedPaisa: 0,
      totalOutstandingPaisa: 0,
      unpaidInvoicesCount: 0,
      partiesSet: new Set<string>(),
    });
  }

  let totalOutstandingPaisa = 0;
  let totalBilledPaisa = 0;
  let totalCollectedPaisa = 0;
  let totalAgentOutstandingPaisa = 0;
  let totalDirectPassengerOutstandingPaisa = 0;
  let totalCorporateOutstandingPaisa = 0;
  const outstandingAgentsSet = new Set<string>();
  const outstandingPassengersSet = new Set<string>();
  let overdueAbove30Count = 0;
  let departuresWithin7DaysCount = 0;
  let critical72hCount = 0;

  for (const inv of allNonCancelled) {
    totalBilledPaisa += inv.netBilledPaisa;
    totalCollectedPaisa += inv.netPaidPaisa;
    totalOutstandingPaisa += inv.outstandingPaisa;

    const bucket = categoryTotalsMap.get(inv.serviceCategory as FinancialServiceCategory);
    if (bucket) {
      bucket.totalBilledPaisa += inv.netBilledPaisa;
      bucket.totalCollectedPaisa += inv.netPaidPaisa;
      bucket.totalOutstandingPaisa += inv.outstandingPaisa;
      if (inv.outstandingPaisa > 0) {
        bucket.unpaidInvoicesCount += 1;
        bucket.partiesSet.add(
          inv.responsiblePartyType === "Agent" && inv.agentId
            ? `A:${String((inv.agentId as { _id?: unknown })?._id || inv.agentId)}`
            : `P:${inv.responsiblePartyPhone || inv.responsiblePartyName}`
        );
      }
    }

    if (inv.outstandingPaisa > 0) {
      if (inv.responsiblePartyType === "Agent") {
        totalAgentOutstandingPaisa += inv.outstandingPaisa;
        outstandingAgentsSet.add(
          String((inv.agentId as { _id?: unknown })?._id || inv.agentId || inv.responsiblePartyName)
        );
      } else if (inv.responsiblePartyType === "Corporate Client") {
        totalCorporateOutstandingPaisa += inv.outstandingPaisa;
        outstandingPassengersSet.add(inv.responsiblePartyPhone || inv.responsiblePartyName);
      } else {
        totalDirectPassengerOutstandingPaisa += inv.outstandingPaisa;
        outstandingPassengersSet.add(
          inv.passengerId ? String(inv.passengerId) : inv.responsiblePartyPhone || inv.responsiblePartyName
        );
      }

      const aging = computeDueAging(inv.dueDate, inv.outstandingPaisa, now);
      if (aging.dueDays !== null && aging.dueDays > 30) overdueAbove30Count += 1;

      const risk = computeFlightRisk(inv.flightDate, inv.travelStatus, inv.outstandingPaisa, now);
      if (risk.riskLevel === "warning_7d") departuresWithin7DaysCount += 1;
      if (risk.riskLevel === "critical_72h") {
        departuresWithin7DaysCount += 1;
        critical72hCount += 1;
      }
    }
  }

  const categorySummary = FINANCIAL_SERVICE_CATEGORIES.map((cat) => {
    const c = categoryTotalsMap.get(cat)!;
    return {
      serviceCategory: c.serviceCategory,
      totalBilledPaisa: c.totalBilledPaisa,
      totalCollectedPaisa: c.totalCollectedPaisa,
      totalOutstandingPaisa: c.totalOutstandingPaisa,
      unpaidInvoicesCount: c.unpaidInvoicesCount,
      outstandingPartiesCount: c.partiesSet.size,
    };
  });

  // Build filtered query
  const filter: Record<string, unknown> = {};
  if (serviceCategory) filter.serviceCategory = serviceCategory;
  if (partyType) filter.responsiblePartyType = partyType;
  if (agentId) {
    filter.$or = [{ agentId }, { associatedAgentId: agentId }];
  }
  if (paymentStatus) {
    filter.paymentStatus = paymentStatus;
  } else if (dueState !== "all") {
    // Master Due List defaults to active outstanding or matching records
    filter.paymentStatus = { $ne: "Cancelled" };
  }

  if (dueState === "outstanding") {
    filter.outstandingPaisa = { $gt: 0 };
  } else if (dueState === "upcoming7d") {
    filter.outstandingPaisa = { $gt: 0 };
    filter.travelStatus = "scheduled";
    filter.flightDate = { $gte: now, $lte: next7d };
  } else if (dueState === "critical72h") {
    filter.outstandingPaisa = { $gt: 0 };
    filter.travelStatus = "scheduled";
    filter.flightDate = { $gte: now, $lte: next72h };
  } else if (dueState === "overdue30") {
    const cutoff30 = new Date(now.getTime() - 30 * 86400 * 1000);
    filter.outstandingPaisa = { $gt: 0 };
    filter.dueDate = { $lt: cutoff30 };
  }

  if (fromDate || toDate) {
    const dateCond: Record<string, Date> = {};
    if (fromDate) dateCond.$gte = new Date(fromDate);
    if (toDate) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      dateCond.$lte = end;
    }
    filter.invoiceDate = dateCond;
  }

  if (minDueBdt !== null && Number.isFinite(minDueBdt)) {
    filter.outstandingPaisa = { ...(filter.outstandingPaisa as object), $gte: bdtToPaisa(minDueBdt) };
  }
  if (maxDueBdt !== null && Number.isFinite(maxDueBdt)) {
    filter.outstandingPaisa = { ...(filter.outstandingPaisa as object), $lte: bdtToPaisa(maxDueBdt) };
  }

  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    const orClauses: Record<string, unknown>[] = [
      { invoiceNumber: rx },
      { responsiblePartyName: rx },
      { responsiblePartyPhone: rx },
      { responsiblePartyCode: rx },
      { linkedPassengerName: rx },
      { registrationReference: rx },
      { pnrReference: rx },
    ];
    if (canViewPassport) {
      orClauses.push({ linkedPassportNumber: rx });
    }
    filter.$and = [...((filter.$and as Record<string, unknown>[]) || []), { $or: orClauses }];
  }

  const sortSpec: Record<string, 1 | -1> =
    sortBy === "invoiceDate"
      ? { invoiceDate: sortDir }
      : sortBy === "flightDate"
        ? { flightDate: sortDir, outstandingPaisa: -1 }
        : sortBy === "dueDate"
          ? { dueDate: sortDir, outstandingPaisa: -1 }
          : { outstandingPaisa: sortDir, invoiceDate: -1 };

  const matchedRaw = await FinancialInvoice.find(filter)
    .populate("agentId", "name companyName agentCode phone")
    .populate("associatedAgentId", "name companyName agentCode phone")
    .sort(sortSpec)
    .lean();

  const enrichedAll = matchedRaw
    .map((inv) => {
      const aging = computeDueAging(inv.dueDate, inv.outstandingPaisa, now);
      const flightRisk = computeFlightRisk(inv.flightDate, inv.travelStatus, inv.outstandingPaisa, now);
      const populatedAgent = inv.agentId as unknown as {
        _id?: string;
        name?: string;
        companyName?: string;
        agentCode?: string;
        phone?: string;
      } | null;
      const assocAgent = inv.associatedAgentId as unknown as {
        _id?: string;
        name?: string;
        agentCode?: string;
      } | null;

      return {
        _id: String(inv._id),
        invoiceNumber: inv.invoiceNumber,
        serviceCategory: inv.serviceCategory,
        responsiblePartyType: inv.responsiblePartyType,
        responsiblePartyName: inv.responsiblePartyName,
        responsiblePartyCode: inv.responsiblePartyCode,
        responsiblePartyPhone: inv.responsiblePartyPhone,
        agentId: populatedAgent?._id ? String(populatedAgent._id) : null,
        agentName: populatedAgent?.name || inv.associatedAgentName || assocAgent?.name || "",
        associatedAgentName: inv.associatedAgentName || assocAgent?.name || "",
        linkedPassengerName: inv.linkedPassengerName,
        passportDisplay: canViewPassport
          ? inv.linkedPassportNumber || inv.linkedPassportMasked
          : inv.linkedPassportMasked,
        registrationReference: inv.registrationReference,
        hajjRegistrationId: inv.hajjRegistrationId ? String(inv.hajjRegistrationId) : null,
        umrahGroupId: inv.umrahGroupId ? String(inv.umrahGroupId) : null,
        netBilledPaisa: inv.netBilledPaisa,
        netPaidPaisa: inv.netPaidPaisa,
        outstandingPaisa: inv.outstandingPaisa,
        invoiceDate: inv.invoiceDate,
        dueDate: inv.dueDate || null,
        flightDate: inv.flightDate || null,
        travelStatus: inv.travelStatus,
        paymentStatus: inv.paymentStatus,
        isPartiallyPaid: inv.netPaidPaisa > 0 && inv.outstandingPaisa > 0,
        lastPaymentDate: inv.lastPaymentDate || null,
        dueDays: aging.dueDays,
        agingBucket: aging.agingBucket,
        isOverdue: aging.isOverdue,
        flightRiskLevel: flightRisk.riskLevel,
        hoursUntilDeparture: flightRisk.hoursUntilDeparture,
        remarks: inv.remarks,
      };
    })
    .filter((row) => {
      if (agingFilter && row.agingBucket !== agingFilter) return false;
      return true;
    });

  // Group-by-Agent mode: aggregates ONLY invoices where agent is financially responsible (no double-counting)
  let agentGroups: Array<{
    agentId: string;
    agentName: string;
    agentCode: string;
    agentPhone: string;
    invoicesCount: number;
    linkedPassengersCount: number;
    totalBilledPaisa: number;
    totalPaidPaisa: number;
    totalOutstandingPaisa: number;
    invoices: typeof enrichedAll;
  }> = [];

  if (groupBy === "agent") {
    const map = new Map<string, (typeof agentGroups)[number]>();
    for (const row of enrichedAll) {
      if (row.responsiblePartyType !== "Agent" || !row.agentId) continue;
      let grp = map.get(row.agentId);
      if (!grp) {
        grp = {
          agentId: row.agentId,
          agentName: row.responsiblePartyName,
          agentCode: row.responsiblePartyCode || "",
          agentPhone: row.responsiblePartyPhone || "",
          invoicesCount: 0,
          linkedPassengersCount: 0,
          totalBilledPaisa: 0,
          totalPaidPaisa: 0,
          totalOutstandingPaisa: 0,
          invoices: [],
        };
        map.set(row.agentId, grp);
      }
      grp.invoicesCount += 1;
      grp.totalBilledPaisa += row.netBilledPaisa;
      grp.totalPaidPaisa += row.netPaidPaisa;
      grp.totalOutstandingPaisa += row.outstandingPaisa;
      grp.invoices.push(row);
    }
    for (const grp of map.values()) {
      const paxSet = new Set(grp.invoices.map((i) => i.linkedPassengerName || i.invoiceNumber));
      grp.linkedPassengersCount = paxSet.size;
    }
    agentGroups = Array.from(map.values()).sort(
      (a, b) => b.totalOutstandingPaisa - a.totalOutstandingPaisa
    );
  }

  const total = enrichedAll.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const paginatedItems = enrichedAll.slice((page - 1) * limit, page * limit);

  return NextResponse.json({
    isPersistentDb: isPersistentMongoDatabase(),
    summary: {
      totalBilledPaisa,
      totalCollectedPaisa,
      totalOutstandingPaisa,
      totalAgentOutstandingPaisa,
      totalDirectPassengerOutstandingPaisa,
      totalCorporateOutstandingPaisa,
      outstandingAgentsCount: outstandingAgentsSet.size,
      outstandingPassengersCount: outstandingPassengersSet.size,
      overdueAbove30Count,
      departuresWithin7DaysCount,
      critical72hCount,
    },
    categorySummary,
    items: paginatedItems,
    agentGroups,
    pagination: { page, limit, total, totalPages },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("receive_payments");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  const serviceCategory = String(clean.serviceCategory || "") as FinancialServiceCategory;
  if (!FINANCIAL_SERVICE_CATEGORIES.includes(serviceCategory)) {
    return NextResponse.json({ error: "Invalid service category" }, { status: 400 });
  }

  const responsiblePartyType = (String(clean.responsiblePartyType || "Direct Passenger") as PartyType);
  const billedBdt = Number(clean.agreedAmountBdt || 0);
  if (!Number.isFinite(billedBdt) || billedBdt <= 0) {
    return NextResponse.json({ error: "Agreed billed amount (BDT) must be greater than 0." }, { status: 400 });
  }

  try {
    await connectDB();

    let partyName = String(clean.responsiblePartyName || "").trim();
    let partyPhone = String(clean.responsiblePartyPhone || "").trim();
    let partyCode = "";
    const agentId = clean.agentId ? String(clean.agentId) : null;

    if (responsiblePartyType === "Agent") {
      if (!agentId) {
        return NextResponse.json({ error: "Please select a registered Agent for Agent billing." }, { status: 400 });
      }
      const agent = await Agent.findById(agentId).lean();
      if (!agent) return NextResponse.json({ error: "Selected Agent not found." }, { status: 404 });
      partyName = agent.name;
      partyPhone = agent.phone;
      partyCode = agent.agentCode;
    } else if (!partyName || !partyPhone) {
      return NextResponse.json({ error: "Customer name and phone number are required." }, { status: 400 });
    }

    const passengerName = String(clean.linkedPassengerName || (responsiblePartyType !== "Agent" ? partyName : "")).trim();
    const passenger = passengerName
      ? await upsertCustomerPassenger({
          fullName: passengerName,
          phone: String(clean.linkedPassengerPhone || partyPhone),
          passportNumber: String(clean.linkedPassportNumber || ""),
          associatedAgentId: agentId,
        })
      : null;

    const invoice = await createFinancialInvoice(
      {
        idempotencyKey: clean.idempotencyKey ? String(clean.idempotencyKey) : undefined,
        serviceCategory,
        responsiblePartyType,
        responsiblePartyName: partyName,
        responsiblePartyPhone: partyPhone,
        responsiblePartyCode: partyCode || passenger?.passengerCode || "",
        agentId: responsiblePartyType === "Agent" ? agentId : null,
        associatedAgentId: agentId,
        associatedAgentName: responsiblePartyType === "Agent" ? partyName : "",
        passengerId: passenger ? String(passenger._id) : null,
        linkedPassengerName: passengerName,
        linkedPassportNumber: String(clean.linkedPassportNumber || ""),
        registrationReference: String(clean.registrationReference || ""),
        pnrReference: String(clean.pnrReference || ""),
        sourceModule:
          serviceCategory === "Visa Processing"
            ? "visa_processing"
            : serviceCategory === "Ticket"
              ? "air_ticket"
              : serviceCategory === "Medical"
                ? "medical"
                : serviceCategory === "Visit Visa"
                  ? "visit_visa"
                  : serviceCategory === "Others"
                    ? "others"
                    : "manual_invoice",
        originalAgreedPaisa: bdtToPaisa(billedBdt),
        invoiceDate: clean.invoiceDate ? new Date(String(clean.invoiceDate)) : new Date(),
        dueDate: clean.dueDate ? new Date(String(clean.dueDate)) : null,
        flightDate: clean.flightDate ? new Date(String(clean.flightDate)) : null,
        remarks: String(clean.remarks || ""),
      },
      { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email }
    );

    await logAdminActivity({
      admin: auth.admin,
      action: "CREATE_INVOICE",
      module: "due-list",
      targetId: String(invoice._id),
      summary: `Created ${invoice.invoiceNumber} (${invoice.serviceCategory}) for ${invoice.responsiblePartyName} — BDT ${billedBdt}`,
      ipAddress: auth.ip,
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create invoice.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
