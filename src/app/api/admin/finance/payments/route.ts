import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import {
  PAYMENT_METHODS,
  PaymentTransaction,
  type PaymentMethod,
} from "@/models";
import { postInvoicePayment } from "@/lib/finance/ledger";
import { bdtToPaisa } from "@/lib/finance/money";
import { escapeRegex, sanitizeObject } from "@/lib/security/crypto";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("view_financial_dashboard");
  if (!auth.ok) return auth.response;

  await connectDB();
  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const serviceCategory = sp.get("serviceCategory") || "";
  const paymentMethod = sp.get("paymentMethod") || "";
  const invoiceId = sp.get("invoiceId") || "";
  const includeReversed = sp.get("includeReversed") !== "false";
  const fromDate = sp.get("fromDate") || "";
  const toDate = sp.get("toDate") || "";
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(200, Math.max(1, Number(sp.get("limit") || 30)));

  const filter: Record<string, unknown> = {};
  if (serviceCategory) filter.serviceCategory = serviceCategory;
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (invoiceId) filter.invoiceId = invoiceId;
  if (!includeReversed) filter.isReversed = false;

  if (fromDate || toDate) {
    const cond: Record<string, Date> = {};
    if (fromDate) cond.$gte = new Date(fromDate);
    if (toDate) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      cond.$lte = end;
    }
    filter.paymentDate = cond;
  }

  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { receiptNumber: rx },
      { paymentReference: rx },
      { responsiblePartyName: rx },
      { transactionReference: rx },
    ];
  }

  const [items, total, totalsAgg] = await Promise.all([
    PaymentTransaction.find(filter)
      .populate("invoiceId", "invoiceNumber registrationReference linkedPassengerName serviceCategory")
      .sort({ paymentDate: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    PaymentTransaction.countDocuments(filter),
    PaymentTransaction.aggregate([
      { $match: { ...filter, isReversed: false } },
      { $group: { _id: null, validSumPaisa: { $sum: "$amountPaisa" }, count: { $sum: 1 } } },
    ]),
  ]);

  return NextResponse.json({
    items,
    total,
    validTotalPaisa: totalsAgg[0]?.validSumPaisa || 0,
    validCount: totalsAgg[0]?.count || 0,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("receive_payments");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payment payload." }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  const invoiceId = String(clean.invoiceId || "").trim();
  const amountBdt = Number(clean.amountBdt || 0);
  const paymentMethod = String(clean.paymentMethod || "Cash") as PaymentMethod;

  if (!invoiceId) {
    return NextResponse.json({ error: "Target invoice ID is required." }, { status: 400 });
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return NextResponse.json({ error: "Unsupported payment method." }, { status: 400 });
  }

  try {
    await connectDB();
    const res = await postInvoicePayment(
      {
        invoiceId,
        amountPaisa: bdtToPaisa(amountBdt),
        paymentDate: clean.paymentDate ? new Date(String(clean.paymentDate)) : new Date(),
        paymentMethod,
        accountDestination: String(clean.accountDestination || "Main Cash Counter").trim(),
        transactionReference: String(clean.transactionReference || "").trim(),
        installmentMilestone: String(clean.installmentMilestone || "").trim(),
        nextInstallmentDate: clean.nextInstallmentDate
          ? new Date(String(clean.nextInstallmentDate))
          : undefined,
        remarks: String(clean.remarks || "").trim(),
        idempotencyKey: clean.idempotencyKey ? String(clean.idempotencyKey).trim() : undefined,
        allowExcessCredit: clean.allowExcessCredit === true,
      },
      { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email }
    );

    if (!res.duplicate) {
      await logAdminActivity({
        admin: auth.admin,
        action: "RECEIVE_PAYMENT",
        module: "payments",
        targetId: String(res.payment._id),
        summary: `Receipt ${res.payment.receiptNumber}: Received BDT ${amountBdt} for ${res.invoice.invoiceNumber}`,
        ipAddress: auth.ip,
      });
    }

    return NextResponse.json(res, { status: res.duplicate ? 200 : 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to record payment.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
