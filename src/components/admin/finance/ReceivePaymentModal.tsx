"use client";

import { useState } from "react";
import { Check, AlertCircle, Printer, X } from "lucide-react";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/finance/constants";
import { Button, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa, paisaToBdt } from "@/lib/finance/money";
import type { MoneyReceiptData } from "./MoneyReceiptModal";

export interface PayableInvoiceSummary {
  _id: string;
  invoiceNumber: string;
  responsiblePartyName: string;
  serviceCategory: string;
  registrationReference?: string;
  netBilledPaisa: number;
  netPaidPaisa: number;
  outstandingPaisa: number;
}

export function ReceivePaymentModal({
  invoice,
  onClose,
  onSuccess,
}: {
  invoice: PayableInvoiceSummary | null;
  onClose: () => void;
  onSuccess: (receipt?: MoneyReceiptData) => void;
}) {
  const [amountBdt, setAmountBdt] = useState(() =>
    invoice ? String(paisaToBdt(invoice.outstandingPaisa)) : ""
  );
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [accountDestination, setAccountDestination] = useState("Main Cash Counter");
  const [transactionReference, setTransactionReference] = useState("");
  const [installmentMilestone, setInstallmentMilestone] = useState("");
  const [nextInstallmentDate, setNextInstallmentDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [idempotencyKey] = useState(
    () => `pay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!invoice) return null;

  const submitPayment = async (openReceipt: boolean) => {
    setErr(null);
    const num = Number(amountBdt);
    if (!Number.isFinite(num) || num <= 0) {
      setErr("Enter a valid payment amount greater than BDT 0.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/finance/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: invoice._id,
          amountBdt: num,
          paymentDate,
          paymentMethod,
          accountDestination,
          transactionReference,
          installmentMilestone,
          nextInstallmentDate: nextInstallmentDate || undefined,
          remarks,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to record payment.");
        return;
      }

      if (openReceipt && data.payment) {
        onSuccess({
          receiptNumber: data.payment.receiptNumber,
          paymentReference: data.payment.paymentReference,
          paymentDate: data.payment.paymentDate,
          responsiblePartyName: data.payment.responsiblePartyName,
          responsiblePartyType: data.payment.responsiblePartyType,
          registrationReference: invoice.registrationReference,
          invoiceNumber: invoice.invoiceNumber,
          serviceCategory: invoice.serviceCategory,
          previousBalancePaisa: data.payment.previousBalancePaisa,
          amountPaisa: data.payment.amountPaisa,
          remainingBalancePaisa: data.payment.remainingBalancePaisa,
          paymentMethod: data.payment.paymentMethod,
          accountDestination: data.payment.accountDestination,
          transactionReference: data.payment.transactionReference,
          installmentMilestone: data.payment.installmentMilestone,
          remarks: data.payment.remarks,
          receivedByName: data.payment.receivedByName,
        });
      } else {
        onSuccess();
      }
    } catch {
      setErr("Network error while posting payment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-label="Receive Payment"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#08254A]">Receive Payment</h2>
            <p className="text-xs text-[#64748B]">
              {invoice.invoiceNumber} • {invoice.responsiblePartyName} ({invoice.serviceCategory})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment modal"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F4F7FC] p-3 text-xs">
          <div>
            <div className="text-[#64748B]">Net Billed</div>
            <div className="font-bold text-[#0F172A]">{formatBdtFromPaisa(invoice.netBilledPaisa)}</div>
          </div>
          <div>
            <div className="text-[#64748B]">Already Paid</div>
            <div className="font-bold text-[#10B981]">{formatBdtFromPaisa(invoice.netPaidPaisa)}</div>
          </div>
          <div>
            <div className="text-[#64748B]">Remaining Due</div>
            <div className="font-extrabold text-[#EF4444]">
              {formatBdtFromPaisa(invoice.outstandingPaisa)}
            </div>
          </div>
        </div>

        {err && (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{err}</span>
          </div>
        )}

        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="font-bold text-[#0F172A]">Amount Received (BDT)</label>
                <button
                  type="button"
                  onClick={() => setAmountBdt(String(paisaToBdt(invoice.outstandingPaisa)))}
                  className="font-bold text-[#2563EB] hover:underline"
                >
                  Full Due
                </button>
              </div>
              <Input
                type="number"
                step="0.01"
                value={amountBdt}
                onChange={(e) => setAmountBdt(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0F172A]">Payment Date</label>
              <Input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#0F172A]">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="flex h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A]"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0F172A]">Cash / Bank Account</label>
              <Input
                value={accountDestination}
                onChange={(e) => setAccountDestination(e.target.value)}
                placeholder="e.g., Islami Bank A/C or Cash Desk"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#0F172A]">Transaction / Slip Reference</label>
              <Input
                value={transactionReference}
                onChange={(e) => setTransactionReference(e.target.value)}
                placeholder="Bank slip / bKash TrxID"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0F172A]">Installment Milestone (Optional)</label>
              <Input
                value={installmentMilestone}
                onChange={(e) => setInstallmentMilestone(e.target.value)}
                placeholder="e.g., 2nd Installment"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#0F172A]">Next Installment Date (Optional)</label>
              <Input
                type="date"
                value={nextInstallmentDate}
                onChange={(e) => setNextInstallmentDate(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#0F172A]">Remarks</label>
              <Input
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Collector verification note"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-[#E2E8F0] pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={submitting}
            onClick={() => submitPayment(false)}
          >
            <Check className="h-4 w-4" />
            <span>{submitting ? "Posting..." : "Save Payment"}</span>
          </Button>
          <Button type="button" disabled={submitting} onClick={() => submitPayment(true)}>
            <Printer className="h-4 w-4" />
            <span>Save &amp; Print Receipt</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
