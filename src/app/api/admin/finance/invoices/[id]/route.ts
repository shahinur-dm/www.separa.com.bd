import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { hasPermission } from "@/lib/auth/permissions";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import {
  FinancialAdjustment,
  FinancialInvoice,
  PaymentTransaction,
  WebsiteSettings,
} from "@/models";
import { applyInvoiceAdjustment } from "@/lib/finance/ledger";
import { bdtToPaisa, computeDueAging } from "@/lib/finance/money";
import { sanitizeObject } from "@/lib/security/crypto";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("view_master_due_list");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await connectDB();

  const invoice = await FinancialInvoice.findById(id)
    .populate("agentId", "name companyName agentCode phone email address")
    .lean();
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  const [payments, adjustments, settings] = await Promise.all([
    PaymentTransaction.find({ invoiceId: invoice._id }).sort({ paymentDate: 1, createdAt: 1 }).lean(),
    FinancialAdjustment.find({ invoiceId: invoice._id }).sort({ createdAt: -1 }).lean(),
    WebsiteSettings.findOne({ key: "primary" })
      .select("companyName hotline email headOfficeAddress shukranLogoUrl separaLogoUrl")
      .lean(),
  ]);

  const canViewPassport = hasPermission(auth.admin.permissions, "view_passenger_documents");
  const aging = computeDueAging(invoice.dueDate, invoice.outstandingPaisa);

  return NextResponse.json({
    invoice: {
      ...invoice,
      passportDisplay: canViewPassport
        ? invoice.linkedPassportNumber || invoice.linkedPassportMasked
        : invoice.linkedPassportMasked,
      dueDays: aging.dueDays,
      agingBucket: aging.agingBucket,
    },
    payments,
    adjustments,
    company: settings,
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("edit");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  const adjustmentType = clean.adjustmentType === "credit_discount" ? "credit_discount" : "debit";
  const amountBdt = Number(clean.amountBdt || 0);
  const reason = String(clean.reason || "").trim();

  try {
    await connectDB();
    const res = await applyInvoiceAdjustment(
      {
        invoiceId: id,
        adjustmentType,
        amountPaisa: bdtToPaisa(amountBdt),
        reason,
      },
      { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email }
    );

    await logAdminActivity({
      admin: auth.admin,
      action: "INVOICE_ADJUSTMENT",
      module: "due-list",
      targetId: id,
      summary: `Applied ${adjustmentType} adjustment BDT ${amountBdt} on ${res.invoice.invoiceNumber}`,
      ipAddress: auth.ip,
    });

    return NextResponse.json(res);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to apply adjustment.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
