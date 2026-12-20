import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { hasPermission } from "@/lib/auth/permissions";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import {
  Agent,
  HajjPackage,
  HajjQuota,
  HajjRegistration,
  WebsiteSettings,
  HAJJ_LIFECYCLE_STATUSES,
  type HajjLifecycleStatus,
  type PaymentMethod,
} from "@/models";
import {
  createFinancialInvoice,
  postInvoicePayment,
  runWithDbTransaction,
  upsertCustomerPassenger,
} from "@/lib/finance/ledger";
import { transitionHajjLifecycleStatus } from "@/lib/finance/umrah-groups";
import { bdtToPaisa, maskPassport } from "@/lib/finance/money";
import { escapeRegex, sanitizeObject } from "@/lib/security/crypto";
import { generateReferenceNumber } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("manage_hajj_registrations");
  if (!auth.ok) return auth.response;

  await connectDB();
  const canViewDocs = hasPermission(auth.admin.permissions, "view_passenger_documents");
  const sp = request.nextUrl.searchParams;

  const settings = await WebsiteSettings.findOne({ key: "primary" })
    .select("defaultHajjYear")
    .lean();
  const defaultYear = settings?.defaultHajjYear || "2028";
  const hajjYear = sp.get("hajjYear") || "";
  const agentId = sp.get("agentId") || "";
  const packageSlug = sp.get("packageSlug") || "";
  const lifecycleStatus = sp.get("lifecycleStatus") || "";
  const paymentStatus = sp.get("paymentStatus") || "";
  const visaStatus = sp.get("visaStatus") || "";
  const outstandingOnly = sp.get("outstandingOnly") === "true";
  const q = (sp.get("q") || "").trim();
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(200, Math.max(1, Number(sp.get("limit") || 25)));

  const quotaYear = hajjYear || defaultYear;
  const quotaDoc =
    (await HajjQuota.findOne({ hajjYear: quotaYear }).lean()) || {
      hajjYear: quotaYear,
      totalQuota: 150,
      confirmedCount: 0,
    };

  const yearMatch: Record<string, unknown> = hajjYear ? { hajjYear } : {};
  const allForYear = await HajjRegistration.find(yearMatch)
    .populate("invoiceId", "invoiceNumber netBilledPaisa netPaidPaisa outstandingPaisa paymentStatus")
    .lean();

  let totalPackageValuePaisa = 0;
  let totalPaidPaisa = 0;
  let totalOutstandingPaisa = 0;
  let confirmedRegistrationsCount = 0;

  for (const r of allForYear) {
    const inv = r.invoiceId as unknown as {
      netBilledPaisa?: number;
      netPaidPaisa?: number;
      outstandingPaisa?: number;
    } | null;
    const billed = inv?.netBilledPaisa ?? r.agreedPricePaisa ?? 0;
    const paid = inv?.netPaidPaisa ?? r.totalPaidPaisa ?? 0;
    const due = inv?.outstandingPaisa ?? r.outstandingPaisa ?? Math.max(0, billed - paid);
    if (r.lifecycleStatus !== "Cancelled") {
      totalPackageValuePaisa += billed;
      totalPaidPaisa += paid;
      totalOutstandingPaisa += due;
    }
    if (r.lifecycleStatus === "Confirmed" || r.lifecycleStatus === "Completed") {
      confirmedRegistrationsCount += 1;
    }
  }

  // Filtered query
  const filter: Record<string, unknown> = { ...yearMatch };
  if (agentId) filter.agentId = agentId;
  if (packageSlug) filter.packageSlug = packageSlug;
  if (lifecycleStatus) filter.lifecycleStatus = lifecycleStatus;
  if (visaStatus) filter.visaStatus = visaStatus;

  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    const orClauses: Record<string, unknown>[] = [
      { referenceNumber: rx },
      { fullName: rx },
      { phone: rx },
      { officialTrackingNumber: rx },
      { agentName: rx },
    ];
    if (canViewDocs) {
      orClauses.push({ passportNumber: rx });
    }
    filter.$or = orClauses;
  }

  const matched = await HajjRegistration.find(filter)
    .populate("agentId", "name agentCode phone")
    .populate("invoiceId", "invoiceNumber netBilledPaisa netPaidPaisa outstandingPaisa paymentStatus dueDate")
    .sort({ createdAt: -1 })
    .lean();

  const rows = matched
    .map((r) => {
      const inv = r.invoiceId as unknown as {
        _id?: string;
        invoiceNumber?: string;
        netBilledPaisa?: number;
        netPaidPaisa?: number;
        outstandingPaisa?: number;
        paymentStatus?: string;
      } | null;
      const billedPaisa = inv?.netBilledPaisa ?? r.agreedPricePaisa ?? 0;
      const paidPaisa = inv?.netPaidPaisa ?? r.totalPaidPaisa ?? 0;
      const duePaisa = inv?.outstandingPaisa ?? r.outstandingPaisa ?? Math.max(0, billedPaisa - paidPaisa);
      const progressPct =
        billedPaisa > 0 ? Math.min(100, Math.round((paidPaisa / billedPaisa) * 10000) / 100) : 0;

      const passportDisplay = canViewDocs
        ? r.passportNumber || r.passportMasked || (r.passportLast4 ? `****${r.passportLast4}` : "")
        : r.passportMasked || (r.passportLast4 ? `****${r.passportLast4}` : "");

      return {
        _id: String(r._id),
        referenceNumber: r.referenceNumber,
        hajjYear: r.hajjYear || defaultYear,
        stepStage: r.stepStage,
        officialTrackingNumber: r.officialTrackingNumber || "",
        fullName: r.fullName,
        phone: r.phone,
        email: r.email || "",
        photoUrl: r.photoUrl || "",
        passportDisplay,
        district: r.district || "",
        customerType: r.customerType || "Direct",
        agentId: r.agentId ? String((r.agentId as { _id?: unknown })?._id || r.agentId) : null,
        agentName: r.agentName || "Direct Pilgrim",
        packageSlug: r.packageSlug || "",
        packageTitle: r.packageTitle || r.packageSlug || "",
        agreedPricePaisa: billedPaisa,
        totalPaidPaisa: paidPaisa,
        outstandingPaisa: duePaisa,
        paymentProgressPct: progressPct,
        invoiceId: inv?._id ? String(inv._id) : null,
        invoiceNumber: inv?.invoiceNumber || "",
        paymentStatus: inv?.paymentStatus || (billedPaisa === 0 ? "Unpaid" : duePaisa === 0 ? "Paid" : paidPaisa > 0 ? "Partially Paid" : "Unpaid"),
        lifecycleStatus: r.lifecycleStatus || "Pre-Registered",
        visaStatus: r.visaStatus || "Pending",
        privateDocumentsCount: (r.privateDocumentIds || []).length,
        createdAt: r.createdAt,
      };
    })
    .filter((row) => {
      if (outstandingOnly && row.outstandingPaisa <= 0) return false;
      if (paymentStatus && row.paymentStatus !== paymentStatus) return false;
      return true;
    });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const paginated = rows.slice((page - 1) * limit, page * limit);

  const [packages, agents, yearsList] = await Promise.all([
    HajjPackage.find().select("title slug hajjYear price").sort({ hajjYear: -1, displayOrder: 1 }).lean(),
    Agent.find({ isActive: true }).select("name agentCode phone").sort({ name: 1 }).lean(),
    HajjRegistration.distinct("hajjYear"),
  ]);

  const years = Array.from(new Set([defaultYear, ...yearsList.filter(Boolean), "2027", "2028"])).sort();

  return NextResponse.json({
    summary: {
      hajjYear: quotaYear,
      totalQuota: quotaDoc.totalQuota,
      confirmedRegistrations: confirmedRegistrationsCount,
      availableQuota: Math.max(0, quotaDoc.totalQuota - confirmedRegistrationsCount),
      totalRegistrations: allForYear.length,
      totalPackageValuePaisa,
      totalPaidPaisa,
      totalOutstandingPaisa,
    },
    items: paginated,
    pagination: { page, limit, total, totalPages },
    filtersData: { years, packages, agents },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("manage_hajj_registrations");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const clean = sanitizeObject(raw as Record<string, unknown>);

  const fullName = String(clean.fullName || "").trim();
  const phone = String(clean.phone || "").trim();
  if (!fullName || !phone) {
    return NextResponse.json({ error: "Pilgrim name and phone number are required." }, { status: 400 });
  }

  const hajjYear = String(clean.hajjYear || "2028").trim();
  const lifecycleStatus = (String(clean.lifecycleStatus || "Pre-Registered") as HajjLifecycleStatus);
  if (!HAJJ_LIFECYCLE_STATUSES.includes(lifecycleStatus)) {
    return NextResponse.json({ error: "Invalid lifecycle status." }, { status: 400 });
  }

  try {
    await connectDB();

    const result = await runWithDbTransaction(async (session) => {
      let pkgDoc = null;
      if (clean.packageSlug) {
        pkgDoc = await HajjPackage.findOne({ slug: String(clean.packageSlug) }).session(session);
      }

      let agentDoc = null;
      if (clean.customerType === "Agent" && clean.agentId) {
        agentDoc = await Agent.findById(String(clean.agentId)).session(session);
      }

      const agreedBdt = Number(clean.agreedPriceBdt ?? pkgDoc?.price ?? 0);
      const agreedPricePaisa = bdtToPaisa(agreedBdt);
      const cleanPassport = String(clean.passportNumber || "").trim().toUpperCase();

      await upsertCustomerPassenger(
        {
          fullName,
          phone,
          email: String(clean.email || ""),
          passportNumber: cleanPassport,
          passportExpiryDate: clean.passportExpiryDate ? new Date(String(clean.passportExpiryDate)) : null,
          nidNumber: String(clean.nidNumber || ""),
          photoUrl: String(clean.photoUrl || ""),
          district: String(clean.district || ""),
          associatedAgentId: agentDoc ? String(agentDoc._id) : null,
        },
        session
      );

      const referenceNumber = String(clean.referenceNumber || generateReferenceNumber("HAJJ"));

      const [reg] = await HajjRegistration.create(
        [
          {
            referenceNumber,
            stepStage:
              lifecycleStatus === "Confirmed" || lifecycleStatus === "Completed"
                ? "post-registration"
                : lifecycleStatus === "Registered" || lifecycleStatus === "Processing"
                  ? "final-registration"
                  : "pre-registration",
            hajjYear,
            officialTrackingNumber: String(clean.officialTrackingNumber || ""),
            fullName,
            phone,
            email: String(clean.email || ""),
            photoUrl: String(clean.photoUrl || ""),
            nidNumber: String(clean.nidNumber || ""),
            nidLast4: String(clean.nidNumber || "").slice(-4),
            passportNumber: cleanPassport,
            passportMasked: maskPassport(cleanPassport),
            passportLast4: cleanPassport.slice(-4),
            passportExpiryDate: clean.passportExpiryDate ? new Date(String(clean.passportExpiryDate)) : null,
            district: String(clean.district || ""),
            customerType: agentDoc ? "Agent" : "Direct",
            agentId: agentDoc ? agentDoc._id : null,
            agentName: agentDoc ? agentDoc.name : "",
            packageId: pkgDoc ? pkgDoc._id : null,
            packageSlug: pkgDoc ? pkgDoc.slug : String(clean.packageSlug || ""),
            packageTitle: pkgDoc ? pkgDoc.title?.en : String(clean.packageTitle || ""),
            agreedPricePaisa,
            totalPaidPaisa: 0,
            outstandingPaisa: agreedPricePaisa,
            nextInstallmentDate: clean.nextInstallmentDate
              ? new Date(String(clean.nextInstallmentDate))
              : null,
            lifecycleStatus: "Pre-Registered",
            visaStatus: (String(clean.visaStatus || "Pending") as "Pending"),
            flightDate: pkgDoc?.departureDate || null,
            notes: String(clean.notes || ""),
            consentGiven: true,
            consentAt: new Date(),
            sourcePage: "/admin/hajj-registrations",
            status: "New",
            dossierTimeline: [
              {
                event: "Pilgrim Profile Created",
                detail: `Registered for Hajj ${hajjYear} (${referenceNumber})`,
                actorEmail: auth.admin.email,
                createdAt: new Date(),
              },
            ],
          },
        ],
        { session: session || undefined }
      );
      if (!reg) throw new Error("Failed to create Hajj registration.");

      if (agreedPricePaisa > 0) {
        const isAgentBilled = Boolean(agentDoc && clean.agentResponsible === true);
        const inv = await createFinancialInvoice(
          {
            idempotencyKey: `hajj-reg:${String(reg._id)}`,
            serviceCategory: "Hajj",
            responsiblePartyType: isAgentBilled ? "Agent" : "Direct Passenger",
            responsiblePartyName: isAgentBilled ? agentDoc!.name : reg.fullName,
            responsiblePartyCode: isAgentBilled ? agentDoc!.agentCode : reg.referenceNumber,
            responsiblePartyPhone: isAgentBilled ? agentDoc!.phone : reg.phone,
            agentId: isAgentBilled ? String(agentDoc!._id) : null,
            associatedAgentId: agentDoc ? String(agentDoc._id) : null,
            associatedAgentName: agentDoc ? agentDoc.name : "",
            linkedPassengerName: reg.fullName,
            linkedPassportNumber: cleanPassport,
            registrationReference: reg.referenceNumber,
            sourceModule: "hajj_registration",
            sourceRecordId: String(reg._id),
            hajjRegistrationId: String(reg._id),
            originalAgreedPaisa: agreedPricePaisa,
            dueDate: reg.nextInstallmentDate || null,
            flightDate: reg.flightDate || null,
            remarks: `Hajj ${hajjYear} Package Contract (${reg.packageTitle || reg.referenceNumber})`,
          },
          { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email },
          session
        );

        reg.invoiceId = inv._id;
        await reg.save({ session: session || undefined });

        const initialPaidBdt = Number(clean.initialPaidBdt || 0);
        if (initialPaidBdt > 0) {
          await postInvoicePayment(
            {
              invoiceId: String(inv._id),
              amountPaisa: bdtToPaisa(initialPaidBdt),
              paymentMethod: (String(clean.paymentMethod || "Cash") as PaymentMethod),
              installmentMilestone: "1st Booking Deposit",
              nextInstallmentDate: reg.nextInstallmentDate || null,
              remarks: "Initial deposit upon registration",
              idempotencyKey: `hajj-init:${String(reg._id)}`,
            },
            { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email },
            session
          );
        }
      }

      return reg;
    });

    if (lifecycleStatus !== "Pre-Registered") {
      await transitionHajjLifecycleStatus(
        { registrationId: String(result._id), nextStatus: lifecycleStatus },
        { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email }
      );
    }

    const latest = await HajjRegistration.findById(result._id).lean();
    await logAdminActivity({
      admin: auth.admin,
      action: "CREATE_HAJJ_REGISTRATION",
      module: "hajj-registrations",
      targetId: String(result._id),
      summary: `Created Hajj ${hajjYear} dossier ${result.referenceNumber} for ${fullName}`,
      ipAddress: auth.ip,
    });

    return NextResponse.json({ item: latest }, { status: 201 });
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode || 400;
    const msg = err instanceof Error ? err.message : "Failed to create Hajj registration.";
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi("manage_quota");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  const hajjYear = String(clean.hajjYear || "").trim();
  const totalQuota = Math.max(0, Math.round(Number(clean.totalQuota || 0)));
  if (!hajjYear) {
    return NextResponse.json({ error: "Hajj year is required." }, { status: 400 });
  }

  await connectDB();
  const confirmedCount = await HajjRegistration.countDocuments({
    hajjYear,
    lifecycleStatus: { $in: ["Confirmed", "Completed"] },
  });

  if (totalQuota < confirmedCount) {
    return NextResponse.json(
      { error: `Quota (${totalQuota}) cannot be lower than already confirmed pilgrims (${confirmedCount}).` },
      { status: 400 }
    );
  }

  const quota = await HajjQuota.findOneAndUpdate(
    { hajjYear },
    {
      $set: {
        hajjYear,
        totalQuota,
        confirmedCount,
        notes: String(clean.notes || ""),
        updatedByEmail: auth.admin.email,
      },
    },
    { upsert: true, new: true }
  );

  await logAdminActivity({
    admin: auth.admin,
    action: "UPDATE_HAJJ_QUOTA",
    module: "hajj-registrations",
    summary: `Updated Hajj ${hajjYear} quota to ${totalQuota} seats`,
    ipAddress: auth.ip,
  });

  return NextResponse.json({ quota });
}
