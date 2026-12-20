import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { hasPermission } from "@/lib/auth/permissions";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import {
  FinancialAdjustment,
  FinancialInvoice,
  HajjRegistration,
  PaymentTransaction,
  PrivateDocument,
  HAJJ_LIFECYCLE_STATUSES,
  type HajjLifecycleStatus,
} from "@/models";
import { createFinancialInvoice, upsertCustomerPassenger } from "@/lib/finance/ledger";
import { transitionHajjLifecycleStatus } from "@/lib/finance/umrah-groups";
import { bdtToPaisa, maskPassport } from "@/lib/finance/money";
import { sanitizeObject } from "@/lib/security/crypto";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("manage_hajj_registrations");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await connectDB();

  const reg = await HajjRegistration.findById(id)
    .populate("agentId", "name companyName agentCode phone email")
    .lean();
  if (!reg) {
    return NextResponse.json({ error: "Hajj registration dossier not found." }, { status: 404 });
  }

  const canViewDocs = hasPermission(auth.admin.permissions, "view_passenger_documents");

  const [invoice, privateDocs] = await Promise.all([
    reg.invoiceId ? FinancialInvoice.findById(reg.invoiceId).lean() : null,
    canViewDocs && reg.privateDocumentIds?.length
      ? PrivateDocument.find({ _id: { $in: reg.privateDocumentIds }, isDeleted: false })
          .select("originalName documentType sizeBytes createdAt")
          .lean()
      : [],
  ]);

  const [payments, adjustments] = invoice
    ? await Promise.all([
        PaymentTransaction.find({ invoiceId: invoice._id })
          .sort({ paymentDate: 1, createdAt: 1 })
          .lean(),
        FinancialAdjustment.find({ invoiceId: invoice._id }).sort({ createdAt: 1 }).lean(),
      ])
    : [[], []];

  // Build chronological running ledger with initial contract debit + payment credits + reversals/adjustments
  const contractAmount = invoice?.originalAgreedPaisa ?? reg.agreedPricePaisa ?? 0;
  let runningBalancePaisa = contractAmount;
  const ledgerRows: Array<{
    id: string;
    date: Date;
    receiptNumber: string;
    description: string;
    milestone: string;
    method: string;
    transactionReference: string;
    debitPaisa: number;
    creditPaisa: number;
    runningBalancePaisa: number;
    receivedBy: string;
    isReversed: boolean;
    paymentId?: string;
  }> = [];

  if (contractAmount > 0) {
    ledgerRows.push({
      id: `contract-${String(reg._id)}`,
      date: invoice?.invoiceDate || reg.createdAt || new Date(),
      receiptNumber: invoice?.invoiceNumber || reg.referenceNumber,
      description: `Hajj ${reg.hajjYear || "2028"} Agreed Package Contract (${reg.packageTitle || reg.packageSlug || "Hajj Package"})`,
      milestone: "Initial Contract",
      method: "System Billing",
      transactionReference: reg.referenceNumber,
      debitPaisa: contractAmount,
      creditPaisa: 0,
      runningBalancePaisa,
      receivedBy: invoice?.createdByEmail || "Admin",
      isReversed: false,
    });
  }

  for (const pay of payments) {
    runningBalancePaisa = Math.max(0, runningBalancePaisa - pay.amountPaisa);
    ledgerRows.push({
      id: String(pay._id),
      paymentId: String(pay._id),
      date: pay.paymentDate,
      receiptNumber: pay.receiptNumber,
      description: pay.remarks || `Installment Payment (${pay.paymentReference})`,
      milestone: pay.installmentMilestone || "Installment",
      method: `${pay.paymentMethod}${pay.accountDestination ? ` • ${pay.accountDestination}` : ""}`,
      transactionReference: pay.transactionReference || "-",
      debitPaisa: 0,
      creditPaisa: pay.amountPaisa,
      runningBalancePaisa: pay.isReversed ? runningBalancePaisa : runningBalancePaisa,
      receivedBy: pay.receivedByName || pay.receivedByEmail,
      isReversed: pay.isReversed,
    });
    if (pay.isReversed) {
      runningBalancePaisa += pay.amountPaisa;
      ledgerRows.push({
        id: `rev-${String(pay._id)}`,
        date: pay.reversedAt || new Date(),
        receiptNumber: pay.reversalReference || `REV-${pay.receiptNumber}`,
        description: `Payment Reversal (${pay.receiptNumber}): ${pay.reversalReason}`,
        milestone: "Reversal",
        method: "Audit Reversal",
        transactionReference: pay.receiptNumber,
        debitPaisa: pay.amountPaisa,
        creditPaisa: 0,
        runningBalancePaisa,
        receivedBy: pay.reversedByEmail,
        isReversed: true,
      });
    }
  }

  for (const adj of adjustments) {
    if (adj.adjustmentType === "payment_reversal") continue;
    const isDebit = adj.adjustmentType === "debit";
    runningBalancePaisa = isDebit
      ? runningBalancePaisa + adj.amountPaisa
      : Math.max(0, runningBalancePaisa - adj.amountPaisa);
    ledgerRows.push({
      id: String(adj._id),
      date: (adj as unknown as { createdAt: Date }).createdAt || new Date(),
      receiptNumber: adj.adjustmentNumber,
      description: `${isDebit ? "Debit Adjustment" : "Approved Discount"}: ${adj.reason}`,
      milestone: "Adjustment",
      method: "Authorized Adjustment",
      transactionReference: adj.adjustmentNumber,
      debitPaisa: isDebit ? adj.amountPaisa : 0,
      creditPaisa: isDebit ? 0 : adj.amountPaisa,
      runningBalancePaisa,
      receivedBy: adj.actorEmail,
      isReversed: false,
    });
  }

  const netBilledPaisa = invoice?.netBilledPaisa ?? reg.agreedPricePaisa ?? 0;
  const totalPaidPaisa = invoice?.netPaidPaisa ?? reg.totalPaidPaisa ?? 0;
  const outstandingPaisa = invoice?.outstandingPaisa ?? Math.max(0, netBilledPaisa - totalPaidPaisa);
  const progressPct =
    netBilledPaisa > 0 ? Math.min(100, Math.round((totalPaidPaisa / netBilledPaisa) * 10000) / 100) : 0;

  return NextResponse.json({
    dossier: {
      ...reg,
      passportDisplay: canViewDocs
        ? reg.passportNumber || reg.passportMasked || (reg.passportLast4 ? `****${reg.passportLast4}` : "")
        : reg.passportMasked || (reg.passportLast4 ? `****${reg.passportLast4}` : ""),
      agreedPricePaisa: netBilledPaisa,
      totalPaidPaisa,
      outstandingPaisa,
      paymentProgressPct: progressPct,
    },
    invoice,
    ledgerRows,
    privateDocs,
    canViewDocs,
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("manage_hajj_registrations");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const clean = sanitizeObject(raw as Record<string, unknown>);

  try {
    await connectDB();
    const existing = await HajjRegistration.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Dossier not found." }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};
    const timelineEvents: Array<{ event: string; detail: string; actorEmail: string; createdAt: Date }> = [];

    if (clean.fullName !== undefined) updates.fullName = String(clean.fullName).trim();
    if (clean.phone !== undefined) updates.phone = String(clean.phone).trim();
    if (clean.email !== undefined) updates.email = String(clean.email).trim();
    if (clean.officialTrackingNumber !== undefined) {
      updates.officialTrackingNumber = String(clean.officialTrackingNumber).trim();
    }
    if (clean.passportNumber !== undefined) {
      const p = String(clean.passportNumber).trim().toUpperCase();
      updates.passportNumber = p;
      updates.passportMasked = maskPassport(p);
      updates.passportLast4 = p.slice(-4);
    }
    if (clean.passportExpiryDate !== undefined) {
      updates.passportExpiryDate = clean.passportExpiryDate ? new Date(String(clean.passportExpiryDate)) : null;
    }
    if (clean.visaStatus !== undefined) {
      updates.visaStatus = String(clean.visaStatus);
      timelineEvents.push({
        event: `Visa Status: ${clean.visaStatus}`,
        detail: "Updated via Hajj Dossier",
        actorEmail: auth.admin.email,
        createdAt: new Date(),
      });
    }
    if (clean.flightReference !== undefined) updates.flightReference = String(clean.flightReference).trim();
    if (clean.flightDate !== undefined) {
      updates.flightDate = clean.flightDate ? new Date(String(clean.flightDate)) : null;
    }
    if (clean.hotelAllotment !== undefined) updates.hotelAllotment = String(clean.hotelAllotment).trim();
    if (clean.minaCampInfo !== undefined) updates.minaCampInfo = String(clean.minaCampInfo).trim();
    if (clean.biometricStatus !== undefined) updates.biometricStatus = String(clean.biometricStatus).trim();
    if (clean.vaccinationStatus !== undefined) updates.vaccinationStatus = String(clean.vaccinationStatus).trim();
    if (clean.stepStage !== undefined) updates.stepStage = String(clean.stepStage);
    if (clean.nextInstallmentDate !== undefined) {
      updates.nextInstallmentDate = clean.nextInstallmentDate
        ? new Date(String(clean.nextInstallmentDate))
        : null;
    }
    if (clean.adminNotes !== undefined) updates.adminNotes = String(clean.adminNotes);

    // If agreedPriceBdt is provided for a pre-existing registration that doesn't yet have an invoice, create one cleanly!
    if (clean.agreedPriceBdt !== undefined && !existing.invoiceId) {
      const agreedPaisa = bdtToPaisa(Number(clean.agreedPriceBdt));
      if (agreedPaisa > 0) {
        const pax = await upsertCustomerPassenger({
          fullName: String(updates.fullName || existing.fullName),
          phone: String(updates.phone || existing.phone),
          passportNumber: String(updates.passportNumber || existing.passportNumber || ""),
        });
        const inv = await createFinancialInvoice(
          {
            idempotencyKey: `hajj-reg:${String(existing._id)}`,
            serviceCategory: "Hajj",
            responsiblePartyType: "Direct Passenger",
            responsiblePartyName: String(updates.fullName || existing.fullName),
            responsiblePartyPhone: String(updates.phone || existing.phone),
            responsiblePartyCode: existing.referenceNumber,
            passengerId: pax ? String(pax._id) : null,
            linkedPassengerName: existing.fullName,
            linkedPassportNumber: String(updates.passportNumber || existing.passportNumber || ""),
            registrationReference: existing.referenceNumber,
            sourceModule: "hajj_registration",
            sourceRecordId: String(existing._id),
            hajjRegistrationId: String(existing._id),
            originalAgreedPaisa: agreedPaisa,
            remarks: `Hajj ${existing.hajjYear || "2028"} Package Billing`,
          },
          { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email }
        );
        updates.invoiceId = inv._id;
        updates.agreedPricePaisa = inv.netBilledPaisa;
        updates.outstandingPaisa = inv.outstandingPaisa;
      }
    }

    if (Object.keys(updates).length > 0 || timelineEvents.length > 0) {
      await HajjRegistration.updateOne(
        { _id: id },
        {
          ...(Object.keys(updates).length > 0 ? { $set: updates } : {}),
          ...(timelineEvents.length > 0 ? { $push: { dossierTimeline: { $each: timelineEvents } } } : {}),
        }
      );
    }

    if (clean.lifecycleStatus !== undefined) {
      const nextStatus = String(clean.lifecycleStatus) as HajjLifecycleStatus;
      if (!HAJJ_LIFECYCLE_STATUSES.includes(nextStatus)) {
        return NextResponse.json({ error: "Invalid lifecycle status." }, { status: 400 });
      }
      await transitionHajjLifecycleStatus(
        { registrationId: id, nextStatus },
        { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email }
      );
    }

    const updated = await HajjRegistration.findById(id).lean();
    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE_HAJJ_DOSSIER",
      module: "hajj-registrations",
      targetId: id,
      summary: `Updated Hajj Dossier ${existing.referenceNumber}`,
      ipAddress: auth.ip,
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode || 400;
    const msg = err instanceof Error ? err.message : "Failed to update dossier.";
    return NextResponse.json({ error: msg }, { status });
  }
}
