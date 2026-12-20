"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Search,
  Printer,
  RotateCcw,
  FileSpreadsheet,
  Download,
  AlertCircle,
} from "lucide-react";
import {
  FINANCIAL_SERVICE_CATEGORIES,
  PAYMENT_METHODS,
} from "@/lib/finance/constants";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa, paisaToBdt } from "@/lib/finance/money";
import {
  exportToExcelReport,
  exportToPdfReport,
  openA4PrintReport,
} from "@/lib/finance/exports";
import { MoneyReceiptModal, type MoneyReceiptData } from "./MoneyReceiptModal";

interface PaymentItemRow {
  _id: string;
  paymentReference: string;
  receiptNumber: string;
  serviceCategory: string;
  responsiblePartyType: string;
  responsiblePartyName: string;
  paymentDate: string;
  amountPaisa: number;
  paymentMethod: string;
  accountDestination: string;
  transactionReference: string;
  installmentMilestone: string;
  previousBalancePaisa: number;
  remainingBalancePaisa: number;
  isReversed: boolean;
  reversalReason: string;
  reversalReference: string;
  remarks: string;
  receivedByName: string;
  invoiceId?: {
    _id: string;
    invoiceNumber: string;
    registrationReference: string;
    serviceCategory: string;
  } | null;
}

export function PaymentsHistoryClient({
  canReverse,
  canExport,
}: {
  canReverse: boolean;
  canExport: boolean;
}) {
  const [items, setItems] = useState<PaymentItemRow[]>([]);
  const [validTotalPaisa, setValidTotalPaisa] = useState(0);
  const [validCount, setValidCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [serviceCategory, setServiceCategory] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [receipt, setReceipt] = useState<MoneyReceiptData | null>(null);
  const [reverseTarget, setReverseTarget] = useState<PaymentItemRow | null>(null);
  const [reverseReason, setReverseReason] = useState("");
  const [reverseErr, setReverseErr] = useState<string | null>(null);
  const [reversing, setReversing] = useState(false);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q) qs.set("q", q);
      if (serviceCategory) qs.set("serviceCategory", serviceCategory);
      if (paymentMethod) qs.set("paymentMethod", paymentMethod);
      if (fromDate) qs.set("fromDate", fromDate);
      if (toDate) qs.set("toDate", toDate);
      qs.set("limit", "60");

      const res = await fetch(`/api/admin/finance/payments?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setItems(d.items || []);
        setValidTotalPaisa(d.validTotalPaisa || 0);
        setValidCount(d.validCount || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [q, serviceCategory, paymentMethod, fromDate, toDate]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleReverseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reverseTarget) return;
    setReverseErr(null);
    setReversing(true);
    try {
      const res = await fetch(`/api/admin/finance/payments/${reverseTarget._id}/reverse`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reverseReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReverseErr(data.error || "Reversal failed.");
      } else {
        setReverseTarget(null);
        setReverseReason("");
        loadPayments();
      }
    } catch {
      setReverseErr("Network error during reversal.");
    } finally {
      setReversing(false);
    }
  };

  const buildReport = () => {
    let totalValid = 0;
    const rows = items.map((p, i) => {
      if (!p.isReversed) totalValid += p.amountPaisa;
      return [
        i + 1,
        p.receiptNumber,
        new Date(p.paymentDate).toLocaleDateString("en-GB"),
        p.responsiblePartyName,
        p.serviceCategory,
        p.invoiceId?.invoiceNumber || "-",
        p.paymentMethod,
        paisaToBdt(p.amountPaisa),
        p.receivedByName,
        p.isReversed ? `REVERSED (${p.reversalReference})` : "Posted",
      ];
    });
    return {
      filenameBase: `Payment-Collection-Report-${new Date().toISOString().slice(0, 10)}`,
      reportTitle: "Payment Collection & Money Receipts Report",
      subtitle: `Valid Receipts: ${validCount} | Net Collected: ${formatBdtFromPaisa(totalValid)}`,
      columns: [
        "SL",
        "Receipt No",
        "Date",
        "Party",
        "Service",
        "Invoice",
        "Method",
        "Amount (BDT)",
        "Received By",
        "Status",
      ],
      rows,
      totalsRow: ["", "TOTAL VALID", "", "", "", "", "", paisaToBdt(totalValid), "", ""],
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#10B981]">
            Centralized Collection Ledger
          </span>
          <h1 className="text-2xl font-extrabold text-[#08254A]">
            Payment History &amp; Money Receipts
          </h1>
          <p className="text-xs text-[#64748B]">
            Immutable payment audit history ({validCount} active receipts totaling{" "}
            <strong className="text-[#10B981]">{formatBdtFromPaisa(validTotalPaisa)}</strong>).
          </p>
        </div>

        {canExport && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => exportToExcelReport(buildReport())}>
              <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
              <span>Excel</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportToPdfReport(buildReport())}>
              <Download className="h-4 w-4 text-[#EF4444]" />
              <span>PDF</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => openA4PrintReport(buildReport())}>
              <Printer className="h-4 w-4 text-[#08254A]" />
              <span>Print A4</span>
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search receipt no, party, transaction ref..."
            className="pl-9 text-xs"
          />
        </div>
        <select
          value={serviceCategory}
          onChange={(e) => setServiceCategory(e.target.value)}
          className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
        >
          <option value="">All 7 Services</option>
          {FINANCIAL_SERVICE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
        >
          <option value="">All Methods</option>
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="text-xs" />
          <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="text-xs" />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Receipt &amp; Date</th>
                <th className="px-4 py-3">Party &amp; Invoice</th>
                <th className="px-4 py-3">Method &amp; Ref</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Remaining</th>
                <th className="px-4 py-3">Collected By</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#64748B]">
                    Loading payment receipts...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#64748B]">
                    No payment receipts recorded yet.
                  </td>
                </tr>
              ) : (
                items.map((p) => (
                  <tr key={p._id} className={p.isReversed ? "bg-red-50/50" : "hover:bg-slate-50"}>
                    <td className="px-4 py-3">
                      <div className="font-extrabold text-[#08254A]">{p.receiptNumber}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {new Date(p.paymentDate).toLocaleDateString("en-GB")}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0F172A]">{p.responsiblePartyName}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {p.serviceCategory} • {p.invoiceId?.invoiceNumber || "-"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{p.paymentMethod}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {p.accountDestination} {p.transactionReference ? `• ${p.transactionReference}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className={`font-extrabold ${
                          p.isReversed ? "text-red-500 line-through" : "text-[#10B981]"
                        }`}
                      >
                        {formatBdtFromPaisa(p.amountPaisa)}
                      </div>
                      {p.isReversed && (
                        <Badge variant="warning" className="mt-1">
                          Reversed ({p.reversalReference})
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#64748B]">
                      {formatBdtFromPaisa(p.remainingBalancePaisa)}
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{p.receivedByName}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setReceipt({
                              receiptNumber: p.receiptNumber,
                              paymentReference: p.paymentReference,
                              paymentDate: p.paymentDate,
                              responsiblePartyName: p.responsiblePartyName,
                              responsiblePartyType: p.responsiblePartyType,
                              registrationReference: p.invoiceId?.registrationReference,
                              invoiceNumber: p.invoiceId?.invoiceNumber || "-",
                              serviceCategory: p.serviceCategory,
                              previousBalancePaisa: p.previousBalancePaisa,
                              amountPaisa: p.amountPaisa,
                              remainingBalancePaisa: p.remainingBalancePaisa,
                              paymentMethod: p.paymentMethod,
                              accountDestination: p.accountDestination,
                              transactionReference: p.transactionReference,
                              installmentMilestone: p.installmentMilestone,
                              remarks: p.remarks,
                              receivedByName: p.receivedByName,
                              isReversed: p.isReversed,
                              reversalReference: p.reversalReference,
                            })
                          }
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Receipt</span>
                        </Button>
                        {canReverse && !p.isReversed && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setReverseTarget(p);
                              setReverseReason("");
                              setReverseErr(null);
                            }}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reverse</span>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <MoneyReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />

      {reverseTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <form
            onSubmit={handleReverseSubmit}
            className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
          >
            <h2 className="text-base font-extrabold text-[#EF4444]">
              Authorize Payment Reversal
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Receipt <strong>{reverseTarget.receiptNumber}</strong> for{" "}
              <strong>{formatBdtFromPaisa(reverseTarget.amountPaisa)}</strong> will remain in audit logs as reversed and reopen the invoice due balance.
            </p>
            {reverseErr && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{reverseErr}</span>
              </div>
            )}
            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold">Correction / Reversal Reason *</label>
              <Input
                required
                minLength={4}
                value={reverseReason}
                onChange={(e) => setReverseReason(e.target.value)}
                placeholder="e.g., Duplicate bank entry or cheque dishonored"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setReverseTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" disabled={reversing}>
                {reversing ? "Reversing..." : "Confirm Reversal"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
