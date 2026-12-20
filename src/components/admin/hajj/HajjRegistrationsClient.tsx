"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  FileText,
  Banknote,
  Settings,
  Download,
  FileSpreadsheet,
  Printer,
  X,
  AlertCircle,
} from "lucide-react";
import { PAYMENT_METHODS, HAJJ_LIFECYCLE_STATUSES } from "@/lib/finance/constants";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa, paisaToBdt } from "@/lib/finance/money";
import {
  exportToExcelReport,
  exportToPdfReport,
  openA4PrintReport,
} from "@/lib/finance/exports";
import { ReceivePaymentModal, type PayableInvoiceSummary } from "../finance/ReceivePaymentModal";
import { MoneyReceiptModal, type MoneyReceiptData } from "../finance/MoneyReceiptModal";

interface HajjRegRow {
  _id: string;
  referenceNumber: string;
  hajjYear: string;
  officialTrackingNumber: string;
  fullName: string;
  phone: string;
  email: string;
  passportDisplay: string;
  customerType: "Direct" | "Agent";
  agentName: string;
  packageSlug: string;
  packageTitle: string;
  agreedPricePaisa: number;
  totalPaidPaisa: number;
  outstandingPaisa: number;
  paymentProgressPct: number;
  invoiceId: string | null;
  invoiceNumber: string;
  paymentStatus: string;
  lifecycleStatus: string;
  visaStatus: string;
  privateDocumentsCount: number;
  createdAt: string;
}

export function HajjRegistrationsClient({
  canReceivePayment,
  canManageQuota,
  canExport,
}: {
  canReceivePayment: boolean;
  canManageQuota: boolean;
  canExport: boolean;
}) {
  const [summary, setSummary] = useState({
    hajjYear: "2028",
    totalQuota: 150,
    confirmedRegistrations: 0,
    availableQuota: 150,
    totalRegistrations: 0,
    totalPackageValuePaisa: 0,
    totalPaidPaisa: 0,
    totalOutstandingPaisa: 0,
  });
  const [items, setItems] = useState<HajjRegRow[]>([]);
  const [years, setYears] = useState<string[]>(["2028", "2027"]);
  const [packages, setPackages] = useState<
    Array<{ _id: string; slug: string; hajjYear: string; price: number; title: { en: string } }>
  >([]);
  const [agents, setAgents] = useState<Array<{ _id: string; name: string; agentCode: string }>>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [hajjYear, setHajjYear] = useState("");
  const [agentId, setAgentId] = useState("");
  const [packageSlug, setPackageSlug] = useState("");
  const [lifecycleStatus, setLifecycleStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [visaStatus, setVisaStatus] = useState("");
  const [outstandingOnly, setOutstandingOnly] = useState(false);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [showNew, setShowNew] = useState(false);
  const [showQuotaModal, setShowQuotaModal] = useState(false);
  const [quotaInput, setQuotaInput] = useState("150");
  const [payInvoice, setPayInvoice] = useState<PayableInvoiceSummary | null>(null);
  const [receipt, setReceipt] = useState<MoneyReceiptData | null>(null);
  const [formErr, setFormErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [newReg, setNewReg] = useState({
    fullName: "",
    phone: "",
    email: "",
    passportNumber: "",
    nidNumber: "",
    district: "Dhaka",
    hajjYear: "2028",
    officialTrackingNumber: "",
    customerType: "Direct",
    agentId: "",
    agentResponsible: false,
    packageSlug: "",
    agreedPriceBdt: "680000",
    initialPaidBdt: "0",
    paymentMethod: "Cash",
    lifecycleStatus: "Pre-Registered",
    nextInstallmentDate: "",
    notes: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (hajjYear) qs.set("hajjYear", hajjYear);
      if (agentId) qs.set("agentId", agentId);
      if (packageSlug) qs.set("packageSlug", packageSlug);
      if (lifecycleStatus) qs.set("lifecycleStatus", lifecycleStatus);
      if (paymentStatus) qs.set("paymentStatus", paymentStatus);
      if (visaStatus) qs.set("visaStatus", visaStatus);
      if (outstandingOnly) qs.set("outstandingOnly", "true");
      if (q) qs.set("q", q);
      qs.set("page", String(page));

      const res = await fetch(`/api/admin/hajj-registrations?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setSummary(d.summary);
        setQuotaInput(String(d.summary.totalQuota));
        setItems(d.items || []);
        setTotalPages(d.pagination?.totalPages || 1);
        if (d.filtersData) {
          setYears(d.filtersData.years || ["2028"]);
          setPackages(d.filtersData.packages || []);
          setAgents(d.filtersData.agents || []);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [hajjYear, agentId, packageSlug, lifecycleStatus, paymentStatus, visaStatus, outstandingOnly, q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/hajj-registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReg),
      });
      const d = await res.json();
      if (!res.ok) {
        setFormErr(d.error || "Failed to save Hajj registration.");
      } else {
        setShowNew(false);
        setNewReg({
          fullName: "",
          phone: "",
          email: "",
          passportNumber: "",
          nidNumber: "",
          district: "Dhaka",
          hajjYear: summary.hajjYear || "2028",
          officialTrackingNumber: "",
          customerType: "Direct",
          agentId: "",
          agentResponsible: false,
          packageSlug: "",
          agreedPriceBdt: "680000",
          initialPaidBdt: "0",
          paymentMethod: "Cash",
          lifecycleStatus: "Pre-Registered",
          nextInstallmentDate: "",
          notes: "",
        });
        load();
      }
    } catch {
      setFormErr("Network error.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuotaSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/hajj-registrations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hajjYear: hajjYear || summary.hajjYear,
        totalQuota: Number(quotaInput),
      }),
    });
    if (res.ok) {
      setShowQuotaModal(false);
      load();
    } else {
      const d = await res.json();
      alert(d.error || "Failed to update quota.");
    }
  };

  const buildReport = () => {
    let totAgreed = 0;
    let totPaid = 0;
    let totDue = 0;
    const rows = items.map((r, i) => {
      totAgreed += r.agreedPricePaisa;
      totPaid += r.totalPaidPaisa;
      totDue += r.outstandingPaisa;
      return [
        i + 1,
        r.referenceNumber,
        r.hajjYear,
        r.fullName,
        r.phone,
        r.passportDisplay || "-",
        r.agentName,
        paisaToBdt(r.agreedPricePaisa),
        paisaToBdt(r.totalPaidPaisa),
        paisaToBdt(r.outstandingPaisa),
        r.lifecycleStatus,
        r.visaStatus,
      ];
    });
    return {
      filenameBase: `Hajj-Registrations-${hajjYear || summary.hajjYear}`,
      reportTitle: `Hajj ${hajjYear || summary.hajjYear} Registration Registry`,
      subtitle: `Quota: ${summary.confirmedRegistrations}/${summary.totalQuota} Confirmed | Total Value: ${formatBdtFromPaisa(summary.totalPackageValuePaisa)}`,
      columns: [
        "SL",
        "Reg No",
        "Year",
        "Pilgrim Name",
        "Phone",
        "Passport",
        "Agent/Direct",
        "Agreed (BDT)",
        "Paid (BDT)",
        "Due (BDT)",
        "Status",
        "Visa",
      ],
      rows,
      totalsRow: [
        "",
        "TOTAL",
        "",
        "",
        "",
        "",
        "",
        paisaToBdt(totAgreed),
        paisaToBdt(totPaid),
        paisaToBdt(totDue),
        "",
        "",
      ],
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
            Pilgrimage Operations • Year {summary.hajjYear}
          </span>
          <h1 className="text-2xl font-extrabold text-[#08254A]">
            Hajj Registration Management &amp; Quota Registry
          </h1>
          <p className="text-xs text-[#64748B]">
            Year-wise pilgrim registrations, government-track references, individual dossiers, and installment progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManageQuota && (
            <Button variant="outline" size="sm" onClick={() => setShowQuotaModal(true)}>
              <Settings className="h-4 w-4 text-[#7C3AED]" />
              <span>Set Quota ({summary.totalQuota})</span>
            </Button>
          )}
          {canExport && (
            <>
              <Button variant="outline" size="sm" onClick={() => exportToExcelReport(buildReport())}>
                <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
                <span>Excel</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => exportToPdfReport(buildReport())}>
                <Download className="h-4 w-4 text-[#EF4444]" />
                <span>PDF</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => openA4PrintReport(buildReport())}>
                <Printer className="h-4 w-4" />
                <span>Print</span>
              </Button>
            </>
          )}
          <Button size="sm" onClick={() => setShowNew(true)}>
            <Plus className="h-4 w-4" />
            <span>New Registration</span>
          </Button>
        </div>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#7C3AED] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Configured Quota</div>
          <div className="mt-1 text-2xl font-extrabold text-[#08254A]">{summary.totalQuota}</div>
          <div className="text-[10px] text-[#64748B]">Year {summary.hajjYear} Limit</div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#2563EB] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Confirmed</div>
          <div className="mt-1 text-2xl font-extrabold text-[#2563EB]">
            {summary.confirmedRegistrations}
          </div>
          <div className="text-[10px] text-[#64748B]">
            Total Registered: {summary.totalRegistrations}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#0891B2] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Available Quota</div>
          <div className="mt-1 text-2xl font-extrabold text-[#0891B2]">{summary.availableQuota}</div>
          <div className="text-[10px] text-[#64748B]">Remaining Seats</div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#08254A] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Package Value</div>
          <div className="mt-1 text-lg font-extrabold text-[#08254A]">
            {formatBdtFromPaisa(summary.totalPackageValuePaisa)}
          </div>
          <div className="text-[10px] text-[#64748B]">Contracted Total</div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#10B981] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Total Paid</div>
          <div className="mt-1 text-lg font-extrabold text-[#10B981]">
            {formatBdtFromPaisa(summary.totalPaidPaisa)}
          </div>
          <div className="text-[10px] text-[#64748B]">Received Installments</div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#EF4444] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Outstanding Due</div>
          <div className="mt-1 text-lg font-extrabold text-[#EF4444]">
            {formatBdtFromPaisa(summary.totalOutstandingPaisa)}
          </div>
          <div className="text-[10px] text-[#64748B]">Pending Installments</div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search pilgrim name, phone, reg no, passport..."
            className="pl-9 text-xs"
          />
        </div>

        <select
          value={hajjYear}
          onChange={(e) => {
            setHajjYear(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
        >
          <option value="">All Hajj Years ({summary.hajjYear})</option>
          {years.map((y) => (
            <option key={y} value={y}>
              Hajj {y}
            </option>
          ))}
        </select>

        <select
          value={packageSlug}
          onChange={(e) => {
            setPackageSlug(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
        >
          <option value="">All Packages</option>
          {packages.map((p) => (
            <option key={p._id} value={p.slug}>
              {p.title?.en}
            </option>
          ))}
        </select>

        <select
          value={agentId}
          onChange={(e) => {
            setAgentId(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
        >
          <option value="">All Agents / Direct</option>
          {agents.map((a) => (
            <option key={a._id} value={a._id}>
              {a.name} ({a.agentCode})
            </option>
          ))}
        </select>

        <select
          value={lifecycleStatus}
          onChange={(e) => {
            setLifecycleStatus(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
        >
          <option value="">All Lifecycle Stages</option>
          {HAJJ_LIFECYCLE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[#E2E8F0] px-2 text-xs font-semibold"
          >
            <option value="">Payment Status</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partial</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Overdue">Overdue</option>
          </select>

          <select
            value={visaStatus}
            onChange={(e) => {
              setVisaStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[#E2E8F0] px-2 text-xs font-semibold"
          >
            <option value="">Visa / Verify</option>
            <option value="Pending">Pending</option>
            <option value="Biometric Done">Biometric Done</option>
            <option value="Submitted">Submitted</option>
            <option value="Issued">Issued</option>
          </select>
        </div>

        <label className="flex h-10 items-center gap-2 rounded-xl border border-[#E2E8F0] px-3 text-xs font-bold text-[#08254A]">
          <input
            type="checkbox"
            checked={outstandingOnly}
            onChange={(e) => {
              setOutstandingOnly(e.target.checked);
              setPage(1);
            }}
            className="h-4 w-4 accent-[#EF4444]"
          />
          <span>Outstanding Only</span>
        </label>
      </div>

      {/* Registry Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Pilgrim &amp; Reg No</th>
                <th className="px-4 py-3">Passport &amp; Tracking</th>
                <th className="px-4 py-3">Package &amp; Agent</th>
                <th className="px-4 py-3">Payment Progress</th>
                <th className="px-4 py-3">Stage &amp; Visa</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#64748B]">
                    Loading Hajj registrations...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#64748B]">
                    No Hajj registrations match your criteria.
                  </td>
                </tr>
              ) : (
                items.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/hajj-registrations/${r._id}`}
                        className="font-extrabold text-[#08254A] hover:text-[#2563EB] hover:underline"
                      >
                        {r.fullName}
                      </Link>
                      <div className="text-[11px] text-[#64748B]">
                        {r.referenceNumber} • Hajj {r.hajjYear} • {r.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px]">
                      <div className="font-semibold text-[#0F172A]">
                        PP: {r.passportDisplay || "Not Provided"}
                      </div>
                      <div className="text-[#64748B]">
                        MoHA Track: {r.officialTrackingNumber || "-"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px]">
                      <div className="font-bold text-[#0F172A]">{r.packageTitle || "Custom / Unassigned"}</div>
                      <div className="text-[#64748B]">{r.agentName}</div>
                    </td>
                    <td className="px-4 py-3 min-w-[180px]">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-[#10B981]">{formatBdtFromPaisa(r.totalPaidPaisa)}</span>
                        <span className="text-[#EF4444]">Due: {formatBdtFromPaisa(r.outstandingPaisa)}</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-[#10B981]"
                          style={{ width: `${Math.min(100, r.paymentProgressPct)}%` }}
                        />
                      </div>
                      <div className="mt-0.5 flex justify-between text-[10px] text-[#64748B]">
                        <span>{r.paymentProgressPct}% paid</span>
                        <span>Agreed: {formatBdtFromPaisa(r.agreedPricePaisa)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          r.lifecycleStatus === "Confirmed" || r.lifecycleStatus === "Completed"
                            ? "success"
                            : r.lifecycleStatus === "Cancelled"
                              ? "warning"
                              : "blue"
                        }
                      >
                        {r.lifecycleStatus}
                      </Badge>
                      <div className="mt-1 text-[10px] font-semibold text-[#64748B]">
                        Visa: {r.visaStatus}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Link
                          href={`/admin/hajj-registrations/${r._id}`}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#EFF6FF] px-3 py-1.5 text-[11px] font-bold text-[#2563EB] hover:bg-blue-100"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Dossier</span>
                        </Link>
                        {canReceivePayment && r.invoiceId && r.outstandingPaisa > 0 && (
                          <Button
                            size="sm"
                            onClick={() =>
                              setPayInvoice({
                                _id: r.invoiceId!,
                                invoiceNumber: r.invoiceNumber || r.referenceNumber,
                                responsiblePartyName: r.fullName,
                                serviceCategory: "Hajj",
                                registrationReference: r.referenceNumber,
                                netBilledPaisa: r.agreedPricePaisa,
                                netPaidPaisa: r.totalPaidPaisa,
                                outstandingPaisa: r.outstandingPaisa,
                              })
                            }
                          >
                            <Banknote className="h-3.5 w-3.5" />
                            <span>Installment</span>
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

        <div className="flex items-center justify-between border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
          <span>
            Page {page} / {totalPages}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Prev
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* New Registration Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <form
            onSubmit={handleCreate}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-extrabold text-[#08254A]">New Hajj Pilgrim Registration</h2>
              <button type="button" onClick={() => setShowNew(false)} className="text-[#64748B]">
                <X className="h-5 w-5" />
              </button>
            </div>
            {formErr && (
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span>{formErr}</span>
              </div>
            )}
            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold">Pilgrim Full Name *</label>
                <Input required value={newReg.fullName} onChange={(e) => setNewReg({ ...newReg, fullName: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Phone Number *</label>
                <Input required value={newReg.phone} onChange={(e) => setNewReg({ ...newReg, phone: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Passport Number</label>
                <Input value={newReg.passportNumber} onChange={(e) => setNewReg({ ...newReg, passportNumber: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">NID Number</label>
                <Input value={newReg.nidNumber} onChange={(e) => setNewReg({ ...newReg, nidNumber: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Hajj Year</label>
                <Input required value={newReg.hajjYear} onChange={(e) => setNewReg({ ...newReg, hajjYear: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">MoHA / Tracking Number (Optional)</label>
                <Input value={newReg.officialTrackingNumber} onChange={(e) => setNewReg({ ...newReg, officialTrackingNumber: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Select Hajj Package</label>
                <select
                  value={newReg.packageSlug}
                  onChange={(e) => {
                    const pkg = packages.find((p) => p.slug === e.target.value);
                    setNewReg({
                      ...newReg,
                      packageSlug: e.target.value,
                      agreedPriceBdt: pkg ? String(pkg.price) : newReg.agreedPriceBdt,
                    });
                  }}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  <option value="">Custom / Select Package</option>
                  {packages.map((p) => (
                    <option key={p._id} value={p.slug}>
                      {p.title?.en} ({p.hajjYear})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Lifecycle Status</label>
                <select
                  value={newReg.lifecycleStatus}
                  onChange={(e) => setNewReg({ ...newReg, lifecycleStatus: e.target.value })}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  {HAJJ_LIFECYCLE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Customer Type / Agent</label>
                <select
                  value={newReg.agentId}
                  onChange={(e) =>
                    setNewReg({
                      ...newReg,
                      agentId: e.target.value,
                      customerType: e.target.value ? "Agent" : "Direct",
                    })
                  }
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  <option value="">Direct Pilgrim</option>
                  {agents.map((a) => (
                    <option key={a._id} value={a._id}>
                      Agent: {a.name} ({a.agentCode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Contracted Package Price (BDT)</label>
                <Input
                  type="number"
                  required
                  value={newReg.agreedPriceBdt}
                  onChange={(e) => setNewReg({ ...newReg, agreedPriceBdt: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Initial Deposit Paid (BDT)</label>
                <Input
                  type="number"
                  value={newReg.initialPaidBdt}
                  onChange={(e) => setNewReg({ ...newReg, initialPaidBdt: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Deposit Method</label>
                <select
                  value={newReg.paymentMethod}
                  onChange={(e) => setNewReg({ ...newReg, paymentMethod: e.target.value })}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowNew(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Create Registration & Dossier"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Quota Modal */}
      {showQuotaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <form onSubmit={handleQuotaSave} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-base font-extrabold text-[#08254A]">
              Configure Hajj {hajjYear || summary.hajjYear} Quota
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Currently confirmed: {summary.confirmedRegistrations} pilgrims.
            </p>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold">Total Authorized Quota (Seats)</label>
              <Input
                type="number"
                required
                min={summary.confirmedRegistrations}
                value={quotaInput}
                onChange={(e) => setQuotaInput(e.target.value)}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowQuotaModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Update Quota</Button>
            </div>
          </form>
        </div>
      )}

      {payInvoice && (
        <ReceivePaymentModal
          invoice={payInvoice}
          onClose={() => setPayInvoice(null)}
          onSuccess={(rec) => {
            setPayInvoice(null);
            load();
            if (rec) setReceipt(rec);
          }}
        />
      )}

      <MoneyReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
