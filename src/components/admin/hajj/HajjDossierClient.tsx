"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import {
  PAYMENT_METHODS,
  HAJJ_LIFECYCLE_STATUSES,
  type PaymentMethod,
} from "@/lib/finance/constants";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa, paisaToBdt } from "@/lib/finance/money";
import {
  exportToExcelReport,
  exportToPdfReport,
  openA4PrintReport,
} from "@/lib/finance/exports";
import { MoneyReceiptModal, type MoneyReceiptData } from "../finance/MoneyReceiptModal";

interface DossierPayload {
  dossier: {
    _id: string;
    referenceNumber: string;
    hajjYear: string;
    stepStage: string;
    officialTrackingNumber: string;
    fullName: string;
    phone: string;
    email: string;
    passportDisplay: string;
    passportExpiryDate: string | null;
    district: string;
    customerType: string;
    agentName: string;
    packageTitle: string;
    packageSlug: string;
    agreedPricePaisa: number;
    totalPaidPaisa: number;
    outstandingPaisa: number;
    paymentProgressPct: number;
    nextInstallmentDate: string | null;
    lifecycleStatus: string;
    visaStatus: string;
    flightReference: string;
    flightDate: string | null;
    hotelAllotment: string;
    minaCampInfo: string;
    biometricStatus: string;
    vaccinationStatus: string;
    dossierTimeline: Array<{
      event: string;
      detail: string;
      actorEmail: string;
      createdAt: string;
    }>;
  };
  invoice: {
    _id: string;
    invoiceNumber: string;
    responsiblePartyType: string;
  } | null;
  ledgerRows: Array<{
    id: string;
    paymentId?: string;
    date: string;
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
  }>;
  privateDocs: Array<{
    _id: string;
    originalName: string;
    documentType: string;
    sizeBytes: number;
  }>;
  canViewDocs: boolean;
}

export function HajjDossierClient({
  registrationId,
  canReceivePayment,
  canReversePayment,
  canExport,
}: {
  registrationId: string;
  canReceivePayment: boolean;
  canReversePayment: boolean;
  canExport: boolean;
}) {
  const [data, setData] = useState<DossierPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Installment Form State
  const [payAmountBdt, setPayAmountBdt] = useState("");
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [payMethod, setPayMethod] = useState<PaymentMethod>("Bank");
  const [accountDest, setAccountDest] = useState("Islami Bank Bangladesh Ltd");
  const [txnRef, setTxnRef] = useState("");
  const [milestone, setMilestone] = useState("Installment Payment");
  const [nextDue, setNextDue] = useState("");
  const [remarks, setRemarks] = useState("");
  const [postingPay, setPostingPay] = useState(false);

  // Compliance / Logistics Dossier Form
  const [logistics, setLogistics] = useState({
    officialTrackingNumber: "",
    lifecycleStatus: "Pre-Registered",
    visaStatus: "Pending",
    biometricStatus: "Pending",
    vaccinationStatus: "Pending",
    hotelAllotment: "",
    minaCampInfo: "",
    flightReference: "",
    agreedPriceBdt: "",
  });
  const [savingLogistics, setSavingLogistics] = useState(false);
  const [receipt, setReceipt] = useState<MoneyReceiptData | null>(null);

  const loadDossier = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/hajj-registrations/${registrationId}`);
      if (res.ok) {
        const d: DossierPayload = await res.json();
        setData(d);
        setLogistics({
          officialTrackingNumber: d.dossier.officialTrackingNumber || "",
          lifecycleStatus: d.dossier.lifecycleStatus || "Pre-Registered",
          visaStatus: d.dossier.visaStatus || "Pending",
          biometricStatus: d.dossier.biometricStatus || "Pending",
          vaccinationStatus: d.dossier.vaccinationStatus || "Pending",
          hotelAllotment: d.dossier.hotelAllotment || "",
          minaCampInfo: d.dossier.minaCampInfo || "",
          flightReference: d.dossier.flightReference || "",
          agreedPriceBdt: String(paisaToBdt(d.dossier.agreedPricePaisa || 0)),
        });
      }
    } finally {
      setLoading(false);
    }
  }, [registrationId]);

  useEffect(() => {
    loadDossier();
  }, [loadDossier]);

  if (loading || !data) {
    return <div className="py-16 text-center text-sm text-[#64748B]">Loading Pilgrim Dossier...</div>;
  }

  const d = data.dossier;

  const handlePostInstallment = async (openReceipt: boolean) => {
    setErr(null);
    setMsg(null);
    if (!data.invoice) {
      setErr("Save a contracted Agreed Package Price in Compliance & Logistics first to initialize billing.");
      return;
    }
    const amt = Number(payAmountBdt);
    if (!Number.isFinite(amt) || amt <= 0) {
      setErr("Installment amount must be greater than BDT 0.");
      return;
    }
    setPostingPay(true);
    try {
      const idemKey = `hajj-inst-${d._id}-${amt}-${payDate}-${Date.now()}`;
      const res = await fetch("/api/admin/finance/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: data.invoice._id,
          amountBdt: amt,
          paymentDate: payDate,
          paymentMethod: payMethod,
          accountDestination: accountDest,
          transactionReference: txnRef,
          installmentMilestone: milestone,
          nextInstallmentDate: nextDue || undefined,
          remarks,
          idempotencyKey: idemKey,
        }),
      });
      const resJson = await res.json();
      if (!res.ok) {
        setErr(resJson.error || "Failed to record installment.");
      } else {
        setPayAmountBdt("");
        setTxnRef("");
        setRemarks("");
        setMsg(`Installment ${resJson.payment.receiptNumber} recorded and running ledger updated.`);
        await loadDossier();
        if (openReceipt && resJson.payment) {
          setReceipt({
            receiptNumber: resJson.payment.receiptNumber,
            paymentReference: resJson.payment.paymentReference,
            paymentDate: resJson.payment.paymentDate,
            responsiblePartyName: d.fullName,
            responsiblePartyType: d.customerType,
            registrationReference: d.referenceNumber,
            invoiceNumber: data.invoice.invoiceNumber,
            serviceCategory: "Hajj",
            previousBalancePaisa: resJson.payment.previousBalancePaisa,
            amountPaisa: resJson.payment.amountPaisa,
            remainingBalancePaisa: resJson.payment.remainingBalancePaisa,
            paymentMethod: resJson.payment.paymentMethod,
            accountDestination: resJson.payment.accountDestination,
            transactionReference: resJson.payment.transactionReference,
            installmentMilestone: resJson.payment.installmentMilestone,
            remarks: resJson.payment.remarks,
            receivedByName: resJson.payment.receivedByName,
          });
        }
      }
    } finally {
      setPostingPay(false);
    }
  };

  const handleSaveLogistics = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setSavingLogistics(true);
    try {
      const res = await fetch(`/api/admin/hajj-registrations/${d._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logistics),
      });
      const json = await res.json();
      if (!res.ok) {
        setErr(json.error || "Failed to update dossier.");
      } else {
        setMsg("Dossier status and logistics updated.");
        await loadDossier();
      }
    } finally {
      setSavingLogistics(false);
    }
  };

  const buildLedgerReport = () => ({
    filenameBase: `Hajj-Ledger-${d.referenceNumber}`,
    reportTitle: `Hajj Dossier & Installment Ledger — ${d.fullName}`,
    subtitle: `Reg: ${d.referenceNumber} | Hajj ${d.hajjYear} | Agreed: ${formatBdtFromPaisa(d.agreedPricePaisa)} | Paid: ${formatBdtFromPaisa(d.totalPaidPaisa)} | Due: ${formatBdtFromPaisa(d.outstandingPaisa)}`,
    columns: [
      "Date",
      "Receipt / Ref",
      "Description & Milestone",
      "Method",
      "Debit (BDT)",
      "Credit (BDT)",
      "Running Balance",
      "Received By",
    ],
    rows: data.ledgerRows.map((r) => [
      new Date(r.date).toLocaleDateString("en-GB"),
      r.receiptNumber,
      `${r.description} (${r.milestone})`,
      r.method,
      r.debitPaisa ? paisaToBdt(r.debitPaisa) : "-",
      r.creditPaisa ? paisaToBdt(r.creditPaisa) : "-",
      paisaToBdt(r.runningBalancePaisa),
      r.receivedBy,
    ]),
    totalsRow: [
      "",
      "CLOSING",
      "",
      "",
      paisaToBdt(d.agreedPricePaisa),
      paisaToBdt(d.totalPaidPaisa),
      paisaToBdt(d.outstandingPaisa),
      `${d.paymentProgressPct}% Paid`,
    ],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/hajj-registrations"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Hajj Registration Registry</span>
        </Link>

        {canExport && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => exportToExcelReport(buildLedgerReport())}>
              <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
              <span>Excel Ledger</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportToPdfReport(buildLedgerReport())}>
              <Download className="h-4 w-4 text-[#EF4444]" />
              <span>Download PDF</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => openA4PrintReport(buildLedgerReport())}>
              <Printer className="h-4 w-4" />
              <span>Print Ledger</span>
            </Button>
          </div>
        )}
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{err}</span>
        </div>
      )}

      {/* Profile Header & 5 Financial Cards */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#7C3AED] text-xl font-extrabold text-white">
              {d.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-[#08254A]">{d.fullName}</h1>
                <Badge variant="blue">{d.referenceNumber}</Badge>
                <Badge variant={d.lifecycleStatus === "Confirmed" ? "success" : "neutral"}>
                  {d.lifecycleStatus}
                </Badge>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#64748B]">
                <span>Hajj Year: <strong>{d.hajjYear}</strong></span>
                <span>Phone: <strong>{d.phone}</strong></span>
                <span>Passport: <strong>{d.passportDisplay || "Not Set"}</strong></span>
                <span>Source: <strong>{d.agentName || d.customerType}</strong></span>
                <span>Package: <strong>{d.packageTitle || d.packageSlug || "Custom"}</strong></span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl bg-[#F4F7FC] p-3.5">
            <div className="text-[11px] font-bold uppercase text-[#64748B]">Contracted Price</div>
            <div className="mt-1 text-lg font-extrabold text-[#08254A]">
              {formatBdtFromPaisa(d.agreedPricePaisa)}
            </div>
          </div>
          <div className="rounded-xl bg-emerald-50/70 p-3.5">
            <div className="text-[11px] font-bold uppercase text-[#64748B]">Total Received</div>
            <div data-testid="dossier-total-paid" className="mt-1 text-lg font-extrabold text-[#10B981]">
              {formatBdtFromPaisa(d.totalPaidPaisa)}
            </div>
          </div>
          <div className="rounded-xl bg-red-50/70 p-3.5">
            <div className="text-[11px] font-bold uppercase text-[#64748B]">Remaining Due</div>
            <div data-testid="dossier-outstanding" className="mt-1 text-lg font-extrabold text-[#EF4444]">
              {formatBdtFromPaisa(d.outstandingPaisa)}
            </div>
          </div>
          <div className="rounded-xl bg-[#F4F7FC] p-3.5">
            <div className="text-[11px] font-bold uppercase text-[#64748B]">Next Installment</div>
            <div className="mt-1 text-sm font-extrabold text-[#08254A]">
              {d.nextInstallmentDate
                ? new Date(d.nextInstallmentDate).toLocaleDateString("en-GB")
                : "Not Scheduled"}
            </div>
          </div>
          <div className="rounded-xl bg-[#EFF6FF] p-3.5">
            <div className="text-[11px] font-bold uppercase text-[#64748B]">Collection %</div>
            <div data-testid="dossier-progress-pct" className="mt-1 text-lg font-extrabold text-[#2563EB]">
              {d.paymentProgressPct}%
            </div>
          </div>
        </div>

        {/* Collection Progress Bar */}
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs font-bold">
            <span className="text-[#10B981]">{d.paymentProgressPct}% Collected</span>
            <span className="text-[#64748B]">
              {(Math.max(0, 100 - d.paymentProgressPct)).toFixed(2)}% Remaining
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#10B981] transition-all"
              style={{ width: `${Math.min(100, d.paymentProgressPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Left: Record Installment + Running Ledger */}
        <div className="space-y-6">
          {canReceivePayment && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <h2 className="text-base font-extrabold text-[#08254A]">Record New Installment</h2>
              <p className="text-xs text-[#64748B]">
                Each installment updates the running ledger, Master Due List, and dashboard simultaneously.
              </p>

              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold">Installment Amount (BDT) *</label>
                  <Input
                    type="number"
                    placeholder="e.g., 150000"
                    value={payAmountBdt}
                    onChange={(e) => setPayAmountBdt(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold">Payment Date</label>
                  <Input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block font-bold">Payment Method</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                    className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold">Cash / Bank Destination</label>
                  <Input value={accountDest} onChange={(e) => setAccountDest(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block font-bold">Transaction / Slip Ref</label>
                  <Input value={txnRef} onChange={(e) => setTxnRef(e.target.value)} placeholder="CHQ / TrxID" />
                </div>
                <div>
                  <label className="mb-1 block font-bold">Installment Milestone</label>
                  <Input value={milestone} onChange={(e) => setMilestone(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block font-bold">Next Installment Date</label>
                  <Input type="date" value={nextDue} onChange={(e) => setNextDue(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block font-bold">Remarks</label>
                  <Input value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={postingPay}
                  onClick={() => handlePostInstallment(false)}
                >
                  <Save className="h-4 w-4" />
                  <span>{postingPay ? "Posting..." : "Save Payment"}</span>
                </Button>
                <Button type="button" disabled={postingPay} onClick={() => handlePostInstallment(true)}>
                  <Printer className="h-4 w-4" />
                  <span>Save &amp; Print Money Receipt</span>
                </Button>
              </div>
            </div>
          )}

          {/* Running Installment Ledger */}
          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
            <div className="border-b border-[#E2E8F0] px-5 py-4">
              <h2 className="text-base font-extrabold text-[#08254A]">
                Running Financial Installment Ledger
              </h2>
              <p className="text-xs text-[#64748B]">Chronological double-entry style running balance.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7FC] text-[10px] font-bold uppercase text-[#64748B]">
                  <tr>
                    <th className="px-3 py-2.5">Date &amp; Receipt</th>
                    <th className="px-3 py-2.5">Description</th>
                    <th className="px-3 py-2.5">Debit</th>
                    <th className="px-3 py-2.5">Credit</th>
                    <th className="px-3 py-2.5">Running Due</th>
                    <th className="px-3 py-2.5">By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {data.ledgerRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#64748B]">
                        No ledger transactions yet. Set contracted package price to begin ledger.
                      </td>
                    </tr>
                  ) : (
                    data.ledgerRows.map((row) => (
                      <tr key={row.id} className={row.isReversed ? "bg-red-50/40" : ""}>
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-[#08254A]">{row.receiptNumber}</div>
                          <div className="text-[10px] text-[#64748B]">
                            {new Date(row.date).toLocaleDateString("en-GB")}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-[#0F172A]">{row.description}</div>
                          <div className="text-[10px] text-[#64748B]">
                            {row.milestone} • {row.method}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-[#08254A]">
                          {row.debitPaisa ? formatBdtFromPaisa(row.debitPaisa) : "-"}
                        </td>
                        <td className="px-3 py-2.5 font-bold text-[#10B981]">
                          {row.creditPaisa ? formatBdtFromPaisa(row.creditPaisa) : "-"}
                        </td>
                        <td className="px-3 py-2.5 font-extrabold text-[#EF4444]">
                          {formatBdtFromPaisa(row.runningBalancePaisa)}
                        </td>
                        <td className="px-3 py-2.5 text-[10px] text-[#64748B]">
                          <div>{row.receivedBy}</div>
                          {canReversePayment && row.paymentId && !row.isReversed && (
                            <button
                              type="button"
                              onClick={async () => {
                                const r = window.prompt("Enter reason to reverse this installment:");
                                if (!r) return;
                                await fetch(`/api/admin/finance/payments/${row.paymentId}/reverse`, {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ reason: r }),
                                });
                                loadDossier();
                              }}
                              className="mt-0.5 inline-flex items-center gap-0.5 font-bold text-red-600 hover:underline"
                            >
                              <RotateCcw className="h-3 w-3" /> Reverse
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Compliance, Logistics, Private Docs & Lifecycle Timeline */}
        <div className="space-y-6">
          <form
            onSubmit={handleSaveLogistics}
            className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs text-xs"
          >
            <div className="flex items-center gap-2 border-b pb-2.5">
              <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
              <h2 className="text-sm font-extrabold text-[#08254A]">
                Compliance &amp; Logistics Dossier
              </h2>
            </div>

            {!data.invoice && (
              <div>
                <label className="mb-1 block font-bold text-[#2563EB]">
                  Contracted Package Price (BDT)
                </label>
                <Input
                  type="number"
                  value={logistics.agreedPriceBdt}
                  onChange={(e) => setLogistics({ ...logistics, agreedPriceBdt: e.target.value })}
                  placeholder="Enter agreed price to start billing ledger"
                />
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold">Lifecycle Status</label>
                <select
                  value={logistics.lifecycleStatus}
                  onChange={(e) => setLogistics({ ...logistics, lifecycleStatus: e.target.value })}
                  className="flex h-9 w-full rounded-xl border border-[#E2E8F0] px-2.5 font-semibold"
                >
                  {HAJJ_LIFECYCLE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Visa Status</label>
                <select
                  value={logistics.visaStatus}
                  onChange={(e) => setLogistics({ ...logistics, visaStatus: e.target.value })}
                  className="flex h-9 w-full rounded-xl border border-[#E2E8F0] px-2.5 font-semibold"
                >
                  <option value="Pending">Pending</option>
                  <option value="Biometric Done">Biometric Done</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Issued">Issued</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold">Official MoHA / e-Hajj Tracking No</label>
              <Input
                value={logistics.officialTrackingNumber}
                onChange={(e) => setLogistics({ ...logistics, officialTrackingNumber: e.target.value })}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold">Biometrics Status</label>
                <Input
                  value={logistics.biometricStatus}
                  onChange={(e) => setLogistics({ ...logistics, biometricStatus: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Vaccination Status</label>
                <Input
                  value={logistics.vaccinationStatus}
                  onChange={(e) => setLogistics({ ...logistics, vaccinationStatus: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold">Hotel &amp; Mina Camp Allotment</label>
              <Input
                value={logistics.hotelAllotment}
                onChange={(e) => setLogistics({ ...logistics, hotelAllotment: e.target.value })}
                placeholder="Makkah / Madinah Hotel Room"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold">Mina Camp / Flight Reference</label>
              <Input
                value={logistics.flightReference}
                onChange={(e) => setLogistics({ ...logistics, flightReference: e.target.value })}
                placeholder="e.g., SV-3802 DAC-JED"
              />
            </div>

            <Button type="submit" disabled={savingLogistics} className="w-full">
              {savingLogistics ? "Saving Dossier..." : "Update Dossier & Status"}
            </Button>
          </form>

          {/* Encrypted Private Documents */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs text-xs">
            <div className="mb-3 flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#2563EB]" />
              <h3 className="font-extrabold text-[#08254A]">Encrypted Private Documents</h3>
            </div>
            {!data.canViewDocs ? (
              <p className="text-[#64748B]">Document access requires `view_passenger_documents` permission.</p>
            ) : data.privateDocs.length === 0 ? (
              <p className="text-[#64748B]">No encrypted NID / Passport attachments on this dossier.</p>
            ) : (
              <div className="space-y-2">
                {data.privateDocs.map((doc) => (
                  <a
                    key={doc._id}
                    href={`/api/admin/private-docs/${doc._id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F4F7FC] px-3 py-2 font-semibold text-[#2563EB] hover:bg-[#EFF6FF]"
                  >
                    <span className="truncate">{doc.originalName} ({doc.documentType.toUpperCase()})</span>
                    <span>Decrypt</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Lifecycle Timeline */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs text-xs">
            <h3 className="mb-3 font-extrabold text-[#08254A]">Registration Lifecycle &amp; Audit Timeline</h3>
            <div className="space-y-3">
              {(d.dossierTimeline || []).slice().reverse().map((ev, i) => (
                <div key={i} className="border-l-2 border-[#2563EB] pl-3">
                  <div className="font-bold text-[#0F172A]">{ev.event}</div>
                  <div className="text-[#64748B]">{ev.detail}</div>
                  <div className="text-[10px] text-[#94A3B8]">
                    {ev.actorEmail} • {new Date(ev.createdAt).toLocaleString("en-GB")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <MoneyReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
