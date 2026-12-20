"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Banknote,
  ChevronDown,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Filter,
  MessageCircle,
  Plus,
  Printer,
  Search,
  Users,
  Eye,
  X,
} from "lucide-react";
import {
  FINANCIAL_SERVICE_CATEGORIES,
  PARTY_TYPES,
  type FinancialServiceCategory,
  type PartyType,
} from "@/lib/finance/constants";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa, paisaToBdt } from "@/lib/finance/money";
import {
  exportToExcelReport,
  exportToPdfReport,
  openA4PrintReport,
} from "@/lib/finance/exports";
import { ReceivePaymentModal, type PayableInvoiceSummary } from "./ReceivePaymentModal";
import { MoneyReceiptModal, type MoneyReceiptData } from "./MoneyReceiptModal";

interface CategoryCardItem {
  serviceCategory: FinancialServiceCategory;
  totalBilledPaisa: number;
  totalCollectedPaisa: number;
  totalOutstandingPaisa: number;
  unpaidInvoicesCount: number;
  outstandingPartiesCount: number;
}

interface DueRowItem {
  _id: string;
  invoiceNumber: string;
  serviceCategory: FinancialServiceCategory;
  responsiblePartyType: PartyType;
  responsiblePartyName: string;
  responsiblePartyCode: string;
  responsiblePartyPhone: string;
  agentId: string | null;
  agentName: string;
  associatedAgentName: string;
  linkedPassengerName: string;
  passportDisplay: string;
  registrationReference: string;
  hajjRegistrationId: string | null;
  umrahGroupId: string | null;
  netBilledPaisa: number;
  netPaidPaisa: number;
  outstandingPaisa: number;
  invoiceDate: string;
  dueDate: string | null;
  flightDate: string | null;
  paymentStatus: string;
  isPartiallyPaid: boolean;
  lastPaymentDate: string | null;
  dueDays: number | null;
  agingBucket: string;
  isOverdue: boolean;
  flightRiskLevel: "none" | "warning_7d" | "critical_72h";
  hoursUntilDeparture: number | null;
  remarks: string;
}

interface AgentGroupRow {
  agentId: string;
  agentName: string;
  agentCode: string;
  agentPhone: string;
  invoicesCount: number;
  linkedPassengersCount: number;
  totalBilledPaisa: number;
  totalPaidPaisa: number;
  totalOutstandingPaisa: number;
  invoices: DueRowItem[];
}

const SERVICE_COLOR: Record<string, string> = {
  "Visa Processing": "border-t-[#2563EB] bg-blue-50/40",
  Ticket: "border-t-[#0891B2] bg-cyan-50/40",
  Hajj: "border-t-[#7C3AED] bg-violet-50/40",
  Umrah: "border-t-[#0057D9] bg-sky-50/40",
  Medical: "border-t-[#10B981] bg-emerald-50/40",
  "Visit Visa": "border-t-[#F59E0B] bg-amber-50/40",
  Others: "border-t-[#64748B] bg-slate-50/50",
};

export function MasterDueListClient({
  canReceivePayment,
  canExport,
}: {
  canReceivePayment: boolean;
  canExport: boolean;
}) {
  const sp = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [isPersistentDb, setIsPersistentDb] = useState(true);
  const [summary, setSummary] = useState({
    totalBilledPaisa: 0,
    totalCollectedPaisa: 0,
    totalOutstandingPaisa: 0,
    totalAgentOutstandingPaisa: 0,
    totalDirectPassengerOutstandingPaisa: 0,
    totalCorporateOutstandingPaisa: 0,
    outstandingAgentsCount: 0,
    outstandingPassengersCount: 0,
    overdueAbove30Count: 0,
    departuresWithin7DaysCount: 0,
    critical72hCount: 0,
  });
  const [categories, setCategories] = useState<CategoryCardItem[]>([]);
  const [items, setItems] = useState<DueRowItem[]>([]);
  const [agentGroups, setAgentGroups] = useState<AgentGroupRow[]>([]);
  const [agentsList, setAgentsList] = useState<Array<{ _id: string; name: string; agentCode: string }>>([]);
  const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);

  // Filters
  const [q, setQ] = useState(() => sp.get("q") || "");
  const [serviceCategory, setServiceCategory] = useState(() => sp.get("serviceCategory") || "");
  const [partyType, setPartyType] = useState(() => sp.get("partyType") || "");
  const [agentId, setAgentId] = useState(() => sp.get("agentId") || "");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [dueState, setDueState] = useState(() => sp.get("dueState") || "all");
  const [agingBucket, setAgingBucket] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [minDueBdt, setMinDueBdt] = useState("");
  const [groupByAgent, setGroupByAgent] = useState(() => sp.get("groupBy") === "agent");
  const [sortBy, setSortBy] = useState("outstanding");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Modals
  const [payInvoice, setPayInvoice] = useState<PayableInvoiceSummary | null>(null);
  const [receiptData, setReceiptData] = useState<MoneyReceiptData | null>(null);
  const [ledgerInvoiceId, setLedgerInvoiceId] = useState<string | null>(null);
  const [ledgerDetail, setLedgerDetail] = useState<{
    invoice: DueRowItem & { dueDays: number | null; agingBucket: string };
    payments: Array<{
      _id: string;
      receiptNumber: string;
      paymentDate: string;
      amountPaisa: number;
      paymentMethod: string;
      transactionReference: string;
      receivedByName: string;
      isReversed: boolean;
    }>;
  } | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [waPreviewRow, setWaPreviewRow] = useState<DueRowItem | null>(null);

  // Create Invoice form
  const [newInv, setNewInv] = useState({
    serviceCategory: "Visa Processing" as FinancialServiceCategory,
    responsiblePartyType: "Direct Passenger" as PartyType,
    agentId: "",
    responsiblePartyName: "",
    responsiblePartyPhone: "",
    linkedPassengerName: "",
    linkedPassportNumber: "",
    registrationReference: "",
    agreedAmountBdt: "",
    dueDate: "",
    flightDate: "",
    remarks: "",
  });
  const [creatingInv, setCreatingInv] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q) qs.set("q", q);
      if (serviceCategory) qs.set("serviceCategory", serviceCategory);
      if (partyType) qs.set("partyType", partyType);
      if (agentId) qs.set("agentId", agentId);
      if (paymentStatus) qs.set("paymentStatus", paymentStatus);
      if (dueState) qs.set("dueState", dueState);
      if (agingBucket) qs.set("agingBucket", agingBucket);
      if (fromDate) qs.set("fromDate", fromDate);
      if (toDate) qs.set("toDate", toDate);
      if (minDueBdt) qs.set("minDueBdt", minDueBdt);
      if (groupByAgent) qs.set("groupBy", "agent");
      qs.set("sortBy", sortBy);
      qs.set("page", String(page));
      qs.set("limit", "25");

      const [res, agentsRes] = await Promise.all([
        fetch(`/api/admin/finance/due-list?${qs.toString()}`),
        agentsList.length === 0 ? fetch("/api/admin/finance/agents") : Promise.resolve(null),
      ]);

      if (res.ok) {
        const d = await res.json();
        setIsPersistentDb(Boolean(d.isPersistentDb));
        setSummary(d.summary);
        setCategories(d.categorySummary || []);
        setItems(d.items || []);
        setAgentGroups(d.agentGroups || []);
        setTotalPages(d.pagination?.totalPages || 1);
        setTotalRecords(d.pagination?.total || 0);
      }
      if (agentsRes && agentsRes.ok) {
        const ag = await agentsRes.json();
        setAgentsList(ag.items || []);
      }
    } finally {
      setLoading(false);
    }
  }, [
    q,
    serviceCategory,
    partyType,
    agentId,
    paymentStatus,
    dueState,
    agingBucket,
    fromDate,
    toDate,
    minDueBdt,
    groupByAgent,
    sortBy,
    page,
    agentsList.length,
  ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!ledgerInvoiceId) {
      setLedgerDetail(null);
      return;
    }
    fetch(`/api/admin/finance/invoices/${ledgerInvoiceId}`)
      .then((r) => r.json())
      .then((d) => setLedgerDetail(d))
      .catch(() => {});
  }, [ledgerInvoiceId]);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateErr(null);
    setCreatingInv(true);
    try {
      const res = await fetch("/api/admin/finance/due-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newInv),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateErr(data.error || "Failed to create invoice.");
      } else {
        setShowCreateModal(false);
        setNewInv({
          serviceCategory: "Visa Processing",
          responsiblePartyType: "Direct Passenger",
          agentId: "",
          responsiblePartyName: "",
          responsiblePartyPhone: "",
          linkedPassengerName: "",
          linkedPassportNumber: "",
          registrationReference: "",
          agreedAmountBdt: "",
          dueDate: "",
          flightDate: "",
          remarks: "",
        });
        loadData();
      }
    } catch {
      setCreateErr("Network error while creating invoice.");
    } finally {
      setCreatingInv(false);
    }
  };

  const buildExportPayload = () => {
    const columns = [
      "SL",
      "Invoice No",
      "Service",
      "Party Name",
      "Party Type",
      "Phone",
      "Due Date",
      "Flight Date",
      "Billed (BDT)",
      "Paid (BDT)",
      "Outstanding (BDT)",
      "Due Days",
      "Status",
    ];
    let totBilled = 0;
    let totPaid = 0;
    let totDue = 0;
    const rows = items.map((r, i) => {
      totBilled += r.netBilledPaisa;
      totPaid += r.netPaidPaisa;
      totDue += r.outstandingPaisa;
      return [
        i + 1,
        r.invoiceNumber,
        r.serviceCategory,
        r.responsiblePartyName,
        r.responsiblePartyType,
        r.responsiblePartyPhone,
        r.dueDate ? new Date(r.dueDate).toLocaleDateString("en-GB") : "Unspecified",
        r.flightDate ? new Date(r.flightDate).toLocaleDateString("en-GB") : "-",
        paisaToBdt(r.netBilledPaisa),
        paisaToBdt(r.netPaidPaisa),
        paisaToBdt(r.outstandingPaisa),
        r.dueDays === null ? "Unspecified" : `${r.dueDays}d`,
        r.paymentStatus,
      ];
    });
    return {
      filenameBase: `Master-Due-List-${new Date().toISOString().slice(0, 10)}`,
      reportTitle: serviceCategory ? `${serviceCategory} — Due List Statement` : "Master Due List & Receivables Statement",
      subtitle: `Records: ${items.length} | Filter: ${dueState} ${groupByAgent ? "(Grouped by Agent)" : ""}`,
      columns,
      rows,
      totalsRow: [
        "",
        "TOTAL",
        "",
        "",
        "",
        "",
        "",
        "",
        paisaToBdt(totBilled),
        paisaToBdt(totPaid),
        paisaToBdt(totDue),
        "",
        "",
      ],
    };
  };

  return (
    <div className="space-y-6">
      {!isPersistentDb && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Non-Production In-Memory Database Mode active (`USE_IN_MEMORY_DB=true`). Connect persistent MongoDB for permanent financial retention.
          </span>
        </div>
      )}

      {summary.critical72hCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-[#EF4444] px-2 py-1 text-[10px] font-extrabold text-white">
              CRITICAL 72H FLIGHT ALERT
            </span>
            <span className="font-semibold">
              {summary.critical72hCount} scheduled departure(s) within 72 hours still have unpaid dues ({summary.departuresWithin7DaysCount} within 7 days).
            </span>
          </div>
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              setDueState("critical72h");
              setPage(1);
            }}
          >
            View Critical Departures
          </Button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Centralized Receivable Sub-Ledger
          </span>
          <h1 className="text-2xl font-extrabold text-[#08254A]">
            Master Due List &amp; Receivables
          </h1>
          <p className="text-xs text-[#64748B]">
            Real-time service-wise, agent-wise, and direct passenger receivables calculated from posted transactions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canExport && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportToExcelReport(buildExportPayload())}
              >
                <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
                <span>Excel</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportToPdfReport(buildExportPayload())}
              >
                <Download className="h-4 w-4 text-[#EF4444]" />
                <span>PDF</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openA4PrintReport(buildExportPayload())}
              >
                <Printer className="h-4 w-4 text-[#08254A]" />
                <span>Print A4</span>
              </Button>
            </>
          )}
          {canReceivePayment && (
            <Button size="sm" onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4" />
              <span>Create Invoice</span>
            </Button>
          )}
        </div>
      </div>

      {/* Top Master Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#EF4444] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Total Market Outstanding Due
          </div>
          <div
            data-testid="master-total-outstanding"
            className="mt-1 text-2xl font-extrabold text-[#EF4444]"
          >
            {formatBdtFromPaisa(summary.totalOutstandingPaisa)}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            Total Billed: {formatBdtFromPaisa(summary.totalBilledPaisa)} • Paid:{" "}
            {formatBdtFromPaisa(summary.totalCollectedPaisa)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#2563EB] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Agent Receivables ({summary.outstandingAgentsCount} Agents)
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#08254A]">
            {formatBdtFromPaisa(summary.totalAgentOutstandingPaisa)}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            Billed exclusively under agent responsibility (no double counting)
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#0891B2] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Direct Passenger Dues ({summary.outstandingPassengersCount} Pax)
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#0891B2]">
            {formatBdtFromPaisa(summary.totalDirectPassengerOutstandingPaisa)}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            Corporate Dues: {formatBdtFromPaisa(summary.totalCorporateOutstandingPaisa)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#F59E0B] bg-white p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Overdue &gt; 30d &amp; Flight Risk
          </div>
          <div className="mt-1 flex items-baseline gap-2 text-2xl font-extrabold text-[#F59E0B]">
            <span>{summary.overdueAbove30Count}</span>
            <span className="text-xs font-bold text-[#64748B]">Overdue &gt;30d</span>
          </div>
          <div className="mt-1 text-[11px] font-semibold text-[#EF4444]">
            {summary.departuresWithin7DaysCount} within 7d ({summary.critical72hCount} critical &lt;72h)
          </div>
        </div>
      </div>

      {/* Exact 7 Service-Wise Financial Cards */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
            Service-Wise Receivables (7 Categories — Click to Filter)
          </h2>
          {serviceCategory && (
            <button
              type="button"
              onClick={() => {
                setServiceCategory("");
                setPage(1);
              }}
              className="text-xs font-bold text-[#2563EB] hover:underline"
            >
              Show All 7 Services
            </button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
          {categories.map((cat) => {
            const active = serviceCategory === cat.serviceCategory;
            return (
              <button
                key={cat.serviceCategory}
                type="button"
                data-testid={`service-card-${cat.serviceCategory.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => {
                  setServiceCategory(active ? "" : cat.serviceCategory);
                  setPage(1);
                }}
                className={`rounded-2xl border border-t-4 p-3.5 text-left transition-all ${
                  SERVICE_COLOR[cat.serviceCategory] || "border-t-[#2563EB]"
                } ${
                  active
                    ? "border-[#2563EB] ring-2 ring-[#2563EB]/25 shadow-md"
                    : "border-[#E2E8F0] bg-white hover:border-[#2563EB]/50 hover:shadow-xs"
                }`}
              >
                <div className="truncate text-xs font-extrabold text-[#08254A]">
                  {cat.serviceCategory}
                </div>
                <div className="mt-1.5 text-base font-extrabold text-[#EF4444]">
                  {formatBdtFromPaisa(cat.totalOutstandingPaisa)}
                </div>
                <div className="mt-1 space-y-0.5 text-[10px] text-[#64748B]">
                  <div>Billed: {formatBdtFromPaisa(cat.totalBilledPaisa)}</div>
                  <div>Paid: {formatBdtFromPaisa(cat.totalCollectedPaisa)}</div>
                  <div className="font-semibold text-[#0F172A]">
                    {cat.unpaidInvoicesCount} inv • {cat.outstandingPartiesCount} parties
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters & Group-By-Agent Controls */}
      <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, phone, invoice, registration, passport..."
              className="pl-9 text-xs"
            />
          </div>

          <select
            value={partyType}
            onChange={(e) => {
              setPartyType(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold"
          >
            <option value="">All Party Types</option>
            {PARTY_TYPES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={agentId}
            onChange={(e) => {
              setAgentId(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold"
          >
            <option value="">All Agents</option>
            {agentsList.map((a) => (
              <option key={a._id} value={a._id}>
                {a.name} ({a.agentCode})
              </option>
            ))}
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold"
          >
            <option value="">All Payment Statuses</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Overdue">Overdue</option>
            <option value="Paid">Paid</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Filter className="h-3.5 w-3.5 text-[#64748B]" />
            <select
              value={agingBucket}
              onChange={(e) => {
                setAgingBucket(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs"
            >
              <option value="">All Due Aging</option>
              <option value="Unspecified">Unspecified Due Date</option>
              <option value="Not yet due">Not yet due</option>
              <option value="Due today">Due today</option>
              <option value="1-7 days overdue">1-7 days overdue</option>
              <option value="8-15 days overdue">8-15 days overdue</option>
              <option value="16-30 days overdue">16-30 days overdue</option>
              <option value="31-60 days overdue">31-60 days overdue</option>
              <option value="61-90 days overdue">61-90 days overdue</option>
              <option value="Over 90 days overdue">Over 90 days overdue</option>
            </select>

            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-9 w-36 text-xs"
              aria-label="Invoice from date"
            />
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-9 w-36 text-xs"
              aria-label="Invoice to date"
            />
            <Input
              type="number"
              placeholder="Min Due BDT"
              value={minDueBdt}
              onChange={(e) => setMinDueBdt(e.target.value)}
              className="h-9 w-28 text-xs"
            />

            <button
              type="button"
              onClick={() => {
                setDueState(dueState === "upcoming7d" ? "all" : "upcoming7d");
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                dueState === "upcoming7d" || dueState === "critical72h"
                  ? "bg-[#EF4444] text-white"
                  : "border border-[#E2E8F0] bg-[#FEF2F2] text-[#EF4444] hover:bg-red-100"
              }`}
            >
              Travel Within 7 Days
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="toggle-group-by-agent"
              onClick={() => setGroupByAgent((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                groupByAgent
                  ? "bg-[#2563EB] text-white"
                  : "border border-[#E2E8F0] bg-[#F4F7FC] text-[#08254A] hover:bg-[#EFF6FF]"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Group by Agent: {groupByAgent ? "ON" : "OFF"}</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-semibold"
            >
              <option value="outstanding">Sort: Highest Due</option>
              <option value="flightDate">Sort: Upcoming Flight</option>
              <option value="dueDate">Sort: Earliest Due Date</option>
              <option value="invoiceDate">Sort: Latest Invoice</option>
            </select>
          </div>
        </div>
      </div>

      {/* Group by Agent View */}
      {groupByAgent ? (
        <div className="space-y-3">
          {agentGroups.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              No agent-billed invoices match your filters.
            </div>
          ) : (
            agentGroups.map((ag) => {
              const isOpen = expandedAgentId === ag.agentId;
              return (
                <div
                  key={ag.agentId}
                  className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs"
                >
                  <div
                    onClick={() => setExpandedAgentId(isOpen ? null : ag.agentId)}
                    className="flex cursor-pointer flex-wrap items-center justify-between gap-4 p-4 hover:bg-[#F4F7FC]"
                  >
                    <div className="flex items-center gap-3">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-[#2563EB]" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-[#64748B]" />
                      )}
                      <div>
                        <div className="text-sm font-extrabold text-[#08254A]">
                          {ag.agentName}{" "}
                          <span className="text-xs font-semibold text-[#64748B]">({ag.agentCode})</span>
                        </div>
                        <div className="text-xs text-[#64748B]">
                          {ag.agentPhone} • {ag.invoicesCount} invoices • {ag.linkedPassengersCount} linked passengers
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-xs">
                      <div>
                        <div className="text-[#64748B]">Total Billed</div>
                        <div className="font-bold text-[#0F172A]">{formatBdtFromPaisa(ag.totalBilledPaisa)}</div>
                      </div>
                      <div>
                        <div className="text-[#64748B]">Collected</div>
                        <div className="font-bold text-[#10B981]">{formatBdtFromPaisa(ag.totalPaidPaisa)}</div>
                      </div>
                      <div>
                        <div className="text-[#64748B]">Agent Outstanding</div>
                        <div className="text-sm font-extrabold text-[#EF4444]">
                          {formatBdtFromPaisa(ag.totalOutstandingPaisa)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-[11px] font-bold uppercase text-[#64748B]">
                            <th className="py-2">Invoice</th>
                            <th className="py-2">Service</th>
                            <th className="py-2">Passenger</th>
                            <th className="py-2">Billed</th>
                            <th className="py-2">Paid</th>
                            <th className="py-2">Due</th>
                            <th className="py-2 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                          {ag.invoices.map((inv) => (
                            <tr key={inv._id}>
                              <td className="py-2 font-bold text-[#08254A]">{inv.invoiceNumber}</td>
                              <td className="py-2">{inv.serviceCategory}</td>
                              <td className="py-2">{inv.linkedPassengerName || "-"}</td>
                              <td className="py-2">{formatBdtFromPaisa(inv.netBilledPaisa)}</td>
                              <td className="py-2 text-[#10B981]">{formatBdtFromPaisa(inv.netPaidPaisa)}</td>
                              <td className="py-2 font-bold text-[#EF4444]">
                                {formatBdtFromPaisa(inv.outstandingPaisa)}
                              </td>
                              <td className="py-2 text-right">
                                {canReceivePayment && inv.outstandingPaisa > 0 && (
                                  <Button size="sm" onClick={() => setPayInvoice(inv)}>
                                    Receive
                                  </Button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Main Flat Receivable Table */
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-3 py-3">SL</th>
                  <th className="px-3 py-3">Party / Passenger</th>
                  <th className="px-3 py-3">Service &amp; Invoice</th>
                  <th className="px-3 py-3">Flight / Due Date</th>
                  <th className="px-3 py-3">Billed</th>
                  <th className="px-3 py-3">Paid</th>
                  <th className="px-3 py-3">Outstanding</th>
                  <th className="px-3 py-3">Aging / Status</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-[#64748B]">
                      Loading financial receivables...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-[#64748B]">
                      No receivable records match your filters.
                    </td>
                  </tr>
                ) : (
                  items.map((row, idx) => {
                    const isCritical = row.flightRiskLevel === "critical_72h";
                    const isWarn = row.flightRiskLevel === "warning_7d";
                    return (
                      <tr
                        key={row._id}
                        data-testid={`due-row-${row.invoiceNumber}`}
                        className={
                          isCritical
                            ? "bg-red-100/80 hover:bg-red-100"
                            : isWarn
                              ? "bg-red-50/70 hover:bg-red-50"
                              : "hover:bg-slate-50"
                        }
                      >
                        <td className="px-3 py-3 font-semibold text-[#64748B]">
                          {(page - 1) * 25 + idx + 1}
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-bold text-[#08254A]">{row.responsiblePartyName}</div>
                          <div className="text-[11px] text-[#64748B]">
                            {row.responsiblePartyType} • {row.responsiblePartyPhone}
                          </div>
                          {row.linkedPassengerName && row.responsiblePartyType === "Agent" && (
                            <div className="text-[11px] font-medium text-[#2563EB]">
                              Pax: {row.linkedPassengerName}
                              {row.passportDisplay ? ` (${row.passportDisplay})` : ""}
                            </div>
                          )}
                          {row.responsiblePartyType !== "Agent" && row.passportDisplay && (
                            <div className="text-[11px] text-[#64748B]">PP: {row.passportDisplay}</div>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-block rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#2563EB]">
                            {row.serviceCategory}
                          </span>
                          <div className="mt-1 font-bold text-[#0F172A]">{row.invoiceNumber}</div>
                          {row.registrationReference && (
                            <div className="text-[11px] text-[#64748B]">Ref: {row.registrationReference}</div>
                          )}
                        </td>
                        <td className="px-3 py-3 text-[11px]">
                          {row.flightDate ? (
                            <div className={isCritical || isWarn ? "font-extrabold text-[#EF4444]" : "font-semibold"}>
                              Flight: {new Date(row.flightDate).toLocaleDateString("en-GB")}
                              {isCritical && (
                                <span className="ml-1 inline-block rounded bg-[#EF4444] px-1.5 py-0.5 text-[9px] text-white">
                                  CRITICAL &lt;72H
                                </span>
                              )}
                              {isWarn && !isCritical && (
                                <span className="ml-1 inline-block rounded bg-red-600 px-1.5 py-0.5 text-[9px] text-white">
                                  FLIGHT &lt;7D
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="text-[#64748B]">Flight: -</div>
                          )}
                          <div className="mt-0.5 text-[#64748B]">
                            Due:{" "}
                            {row.dueDate ? new Date(row.dueDate).toLocaleDateString("en-GB") : "Unspecified"}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#0F172A]">
                          {formatBdtFromPaisa(row.netBilledPaisa)}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#10B981]">
                          {formatBdtFromPaisa(row.netPaidPaisa)}
                        </td>
                        <td className="px-3 py-3 font-extrabold text-[#EF4444]">
                          {formatBdtFromPaisa(row.outstandingPaisa)}
                        </td>
                        <td className="px-3 py-3">
                          <Badge
                            variant={
                              row.paymentStatus === "Paid"
                                ? "success"
                                : row.paymentStatus === "Overdue"
                                  ? "warning"
                                  : row.paymentStatus === "Partially Paid"
                                    ? "blue"
                                    : "neutral"
                            }
                          >
                            {row.paymentStatus}
                            {row.isPartiallyPaid && row.isOverdue ? " (Partial)" : ""}
                          </Badge>
                          <div className="mt-1 text-[10px] text-[#64748B]">{row.agingBucket}</div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            {canReceivePayment && row.outstandingPaisa > 0 && (
                              <Button
                                size="sm"
                                onClick={() => setPayInvoice(row)}
                                title="Receive Payment"
                              >
                                <Banknote className="h-3.5 w-3.5" />
                                <span>Pay</span>
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setLedgerInvoiceId(row._id)}
                              title="View Invoice Ledger"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            {row.hajjRegistrationId && (
                              <Link
                                href={`/admin/hajj-registrations/${row.hajjRegistrationId}`}
                                className="inline-flex items-center rounded-xl border border-[#E2E8F0] px-2.5 py-1 text-[11px] font-bold text-[#7C3AED] hover:bg-violet-50"
                              >
                                Dossier
                              </Link>
                            )}
                            {row.outstandingPaisa > 0 && row.responsiblePartyPhone && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setWaPreviewRow(row)}
                                title="Prepare WhatsApp Reminder"
                              >
                                <MessageCircle className="h-3.5 w-3.5 text-[#15803D]" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
            <span>Showing {items.length} of {totalRecords} invoice records</span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
              </Button>
              <span>
                Page {page} / {totalPages}
              </span>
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
      )}

      {/* Receive Payment Modal */}
      {payInvoice && (
        <ReceivePaymentModal
          invoice={payInvoice}
          onClose={() => setPayInvoice(null)}
          onSuccess={(receipt) => {
            setPayInvoice(null);
            loadData();
            if (receipt) setReceiptData(receipt);
          }}
        />
      )}

      {/* Money Receipt Modal */}
      <MoneyReceiptModal receipt={receiptData} onClose={() => setReceiptData(null)} />

      {/* Ledger Drawer / Modal */}
      {ledgerInvoiceId && ledgerDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#08254A]">
                  Invoice Statement: {ledgerDetail.invoice.invoiceNumber}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {ledgerDetail.invoice.responsiblePartyName} • {ledgerDetail.invoice.serviceCategory}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLedgerInvoiceId(null)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-3 rounded-xl bg-[#F4F7FC] p-3 text-xs">
              <div>
                <div className="text-[#64748B]">Net Billed</div>
                <div className="font-bold">{formatBdtFromPaisa(ledgerDetail.invoice.netBilledPaisa)}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Total Paid</div>
                <div className="font-bold text-[#10B981]">
                  {formatBdtFromPaisa(ledgerDetail.invoice.netPaidPaisa)}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Remaining Due</div>
                <div className="font-extrabold text-[#EF4444]">
                  {formatBdtFromPaisa(ledgerDetail.invoice.outstandingPaisa)}
                </div>
              </div>
            </div>

            <h3 className="mb-2 text-xs font-extrabold uppercase text-[#08254A]">Payment Allocations</h3>
            <div className="space-y-2 text-xs">
              {ledgerDetail.payments.length === 0 ? (
                <p className="text-[#64748B]">No payments recorded yet for this invoice.</p>
              ) : (
                ledgerDetail.payments.map((p) => (
                  <div
                    key={p._id}
                    className={`flex items-center justify-between rounded-xl border p-3 ${
                      p.isReversed ? "border-red-200 bg-red-50/50 line-through" : "border-[#E2E8F0]"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-[#08254A]">{p.receiptNumber}</div>
                      <div className="text-[#64748B]">
                        {new Date(p.paymentDate).toLocaleDateString("en-GB")} • {p.paymentMethod} • By{" "}
                        {p.receivedByName}
                      </div>
                    </div>
                    <div className="font-extrabold text-[#10B981]">{formatBdtFromPaisa(p.amountPaisa)}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Intentional WhatsApp Reminder Preview Modal */}
      {waPreviewRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <h2 className="text-base font-extrabold text-[#08254A]">
              Confirm WhatsApp Payment Reminder
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Recipient: <strong>{waPreviewRow.responsiblePartyName}</strong> ({waPreviewRow.responsiblePartyPhone})
            </p>
            <div className="mt-3 rounded-xl bg-[#F4F7FC] p-3 text-xs text-[#0F172A]">
              Assalamu Alaikum {waPreviewRow.responsiblePartyName}, friendly reminder from Shukran Air International &amp; SEPARA Overseas regarding invoice {waPreviewRow.invoiceNumber} ({waPreviewRow.serviceCategory}). Current outstanding balance is {formatBdtFromPaisa(waPreviewRow.outstandingPaisa)}. Please contact +880 1805-051199 for settlement.
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setWaPreviewRow(null)}>
                Cancel
              </Button>
              <a
                href={`https://wa.me/${waPreviewRow.responsiblePartyPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                  `Assalamu Alaikum ${waPreviewRow.responsiblePartyName}, reminder from Shukran Air International & SEPARA Overseas for invoice ${waPreviewRow.invoiceNumber} (${waPreviewRow.serviceCategory}). Outstanding due: ${formatBdtFromPaisa(waPreviewRow.outstandingPaisa)}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWaPreviewRow(null)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#15803D] px-4 text-xs font-bold text-white hover:bg-[#166534]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Open WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Create New Financial Invoice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <form
            onSubmit={handleCreateInvoice}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-extrabold text-[#08254A]">Create Financial Invoice</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {createErr && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                {createErr}
              </div>
            )}

            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold">Service Category</label>
                <select
                  value={newInv.serviceCategory}
                  onChange={(e) =>
                    setNewInv({ ...newInv, serviceCategory: e.target.value as FinancialServiceCategory })
                  }
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  {FINANCIAL_SERVICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Responsible Party Type</label>
                <select
                  value={newInv.responsiblePartyType}
                  onChange={(e) =>
                    setNewInv({ ...newInv, responsiblePartyType: e.target.value as PartyType })
                  }
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  {PARTY_TYPES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {newInv.responsiblePartyType === "Agent" ? (
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold">Select Agent *</label>
                  <select
                    value={newInv.agentId}
                    onChange={(e) => setNewInv({ ...newInv, agentId: e.target.value })}
                    required
                    className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                  >
                    <option value="">Choose Registered Agent...</option>
                    {agentsList.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.name} ({a.agentCode})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <>
                  <div>
                    <label className="mb-1 block font-bold">Customer / Client Name *</label>
                    <Input
                      required
                      value={newInv.responsiblePartyName}
                      onChange={(e) => setNewInv({ ...newInv, responsiblePartyName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold">Phone Number *</label>
                    <Input
                      required
                      value={newInv.responsiblePartyPhone}
                      onChange={(e) => setNewInv({ ...newInv, responsiblePartyPhone: e.target.value })}
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block font-bold">Linked Passenger Name</label>
                <Input
                  value={newInv.linkedPassengerName}
                  onChange={(e) => setNewInv({ ...newInv, linkedPassengerName: e.target.value })}
                  placeholder="Optional if same as party"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Passport Number</label>
                <Input
                  value={newInv.linkedPassportNumber}
                  onChange={(e) => setNewInv({ ...newInv, linkedPassportNumber: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Agreed Amount (BDT) *</label>
                <Input
                  type="number"
                  required
                  value={newInv.agreedAmountBdt}
                  onChange={(e) => setNewInv({ ...newInv, agreedAmountBdt: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Registration / PNR Ref</label>
                <Input
                  value={newInv.registrationReference}
                  onChange={(e) => setNewInv({ ...newInv, registrationReference: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Payment Due Date</label>
                <Input
                  type="date"
                  value={newInv.dueDate}
                  onChange={(e) => setNewInv({ ...newInv, dueDate: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Scheduled Flight Date</label>
                <Input
                  type="date"
                  value={newInv.flightDate}
                  onChange={(e) => setNewInv({ ...newInv, flightDate: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-bold">Remarks</label>
                <Input
                  value={newInv.remarks}
                  onChange={(e) => setNewInv({ ...newInv, remarks: e.target.value })}
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={creatingInv}>
                {creatingInv ? "Saving..." : "Create Invoice"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
