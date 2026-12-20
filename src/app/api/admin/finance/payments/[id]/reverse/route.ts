import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { logAdminActivity, requireAdminApi } from "@/lib/auth/session";
import { reversePaymentTransaction } from "@/lib/finance/ledger";
import { sanitizeObject } from "@/lib/security/crypto";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("reverse_payments");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const raw = await request.json().catch(() => null);
  const clean = raw && typeof raw === "object" ? sanitizeObject(raw as Record<string, unknown>) : {};
  const reason = String(clean.reason || "").trim();

  try {
    await connectDB();
    const result = await reversePaymentTransaction(
      { paymentId: id, reason },
      { userId: auth.admin.userId, name: auth.admin.name, email: auth.admin.email }
    );

    await logAdminActivity({
      admin: auth.admin,
      action: "REVERSE_PAYMENT",
      module: "payments",
      targetId: id,
      summary: `Reversed ${result.reversedPayment.receiptNumber} (${result.reversedPayment.reversalReference}): ${reason}`,
      ipAddress: auth.ip,
    });

    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to reverse payment.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
