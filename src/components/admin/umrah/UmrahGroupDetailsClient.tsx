"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  Building,
  Download,
  FileSpreadsheet,
  History,
  PieChart,
  Plus,
  Printer,
  Search,
  Users,
  X,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { MEMBER_VISA_STATUSES, PAYMENT_METHODS } from "@/lib/finance/constants";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa, paisaToBdt } from "@/lib/finance/money";
import {
  exportToExcelReport,
  exportToPdfReport,
  openA4PrintReport,
} from "@/lib/finance/exports";
import { ReceivePaymentModal, type PayableInvoiceSummary } from "../finance/ReceivePaymentModal";
import { MoneyReceiptModal, type MoneyReceiptData } from "../finance/MoneyReceiptModal";

interface GroupMemberItem {
  _id: string;
  fullName: string;
  passportDisplay: string;
  phone: string;
  responsiblePartyType: string;
  agentId: string | null;
  agentName: string;
  packageClass: string;
  roomSharing: string;
  agreedPricePaisa: number;
  paidPaisa: number;
  outstandingPaisa: number;
  invoiceId: string | null;
  invoiceNumber: string;
  paymentStatus: string;
  visaStatus: string;
  seatStatus: string;
}

interface GroupDetailsPayload {
  isSuperAdmin: boolean;
  group: {
    _id: string;
    groupCode: string;
    groupName: string;
    packageTitle: string;
    travelMonth: string;
    departureDate: string | null;
    returnDate: string | null;
    durationDays: number;
    airline: string;
    flightNumber: string;
    departureRoute: string;
    returnRoute: string;
    makkahHotel: string;
    madinahHotel: string;
    hotelDistance: string;
    roomSharing: string;
    pricePerPassengerPaisa: number;
    totalCapacity: number;
    bookedSeats: number;
    availableSeats: number;
    occupancyPct: number;
    status: string;
    showAvailabilityPublicly: boolean;
    internalNotes: string;
  };
  financialSummary: {
    totalInvoicedPaisa: number;
    totalCollectedPaisa: number;
    totalOutstandingPaisa: number;
    collectionPct: number;
    hasExpenseRecords: boolean;
    recordedExpensesPaisa: number | null;
    agentBreakdown: Array<{
      agentName: string;
      totalBilledPaisa: number;
      totalCollectedPaisa: number;
      totalOutstandingPaisa: number;
      count: number;
    }>;
  };
  members: GroupMemberItem[];
  agents: Array<{ _id: string; name: string; agentCode: string }>;
  auditLogs: Array<{
    _id: string;
    action: string;
    actorEmail: string;
    summary: string;
    createdAt: string;
  }>;
}

export function UmrahGroupDetailsClient({
  groupId,
  canReceivePayment,
  canExport,
}: {
  groupId: string;
  canReceivePayment: boolean;
  canExport: boolean;
}) {
  const [data, setData] = useState<GroupDetailsPayload | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [tab, setTab] = useState<"members" | "financials" | "logs" | "hotels">("members");
  const [search, setSearch] = useState("");
  const [visaFilter, setVisaFilter] = useState("");
  const [payFilter, setPayFilter] = useState("");
  const [agentFilter, setAgentFilter] = useState("");

  const [showAddMember, setShowAddMember] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [memberErr, setMemberErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [memberForm, setMemberForm] = useState({
    fullName: "",
    passportNumber: "",
    phone: "",
    email: "",
    responsiblePartyType: "Direct Passenger",
    agentId: "",
    roomSharing: "Quad",
    agreedPriceBdt: "",
    initialPaidBdt: "0",
    paymentMethod: "Cash",
    visaStatus: "Pending",
    seatStatus: "Confirmed",
    notes: "",
  });

  const [payInvoice, setPayInvoice] = useState<PayableInvoiceSummary | null>(null);
  const [receipt, setReceipt] = useState<MoneyReceiptData | null>(null);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseBdt, setExpenseBdt] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/umrah-groups/${groupId}`);
      const json = await res.json();
      if (!res.ok) {
        setLoadErr(json.error || "Unable to load group details.");
      } else {
        setData(json);
        setMemberForm((prev) => ({
          ...prev,
          roomSharing: json.group.roomSharing || "Quad",
          agreedPriceBdt:
            prev.agreedPriceBdt || String(paisaToBdt(json.group.pricePerPassengerPaisa || 0)),
        }));
      }
    } catch {
      setLoadErr("Network error.");
    }
  }, [groupId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loadErr) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-bold text-red-700">{loadErr}</p>
        <Link href="/admin/umrah-groups" className="mt-4 inline-block text-xs font-bold text-[#2563EB] underline">
          Return to Umrah Groups Registry
        </Link>
      </div>
    );
  }

  if (!data) {
    return <div className="py-16 text-center text-sm text-[#64748B]">Loading Umrah Group Details...</div>;
  }

  const g = data.group;
  const f = data.financialSummary;

  const filteredMembers = data.members.filter((m) => {
    if (visaFilter && m.visaStatus !== visaFilter) return false;
    if (payFilter && m.paymentStatus !== payFilter) return false;
    if (agentFilter && m.agentId !== agentFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.passportDisplay.toLowerCase().includes(q) ||
        m.agentName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemberErr(null);
    setAddingMember(true);
    try {
      const res = await fetch(`/api/admin/umrah-groups/${g._id}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memberForm),
      });
      const json = await res.json();
      if (!res.ok) {
        setMemberErr(json.error || "Failed to allocate seat.");
      } else {
        setShowAddMember(false);
        setMemberForm({
          fullName: "",
          passportNumber: "",
          phone: "",
          email: "",
          responsiblePartyType: "Direct Passenger",
          agentId: "",
          roomSharing: g.roomSharing || "Quad",
          agreedPriceBdt: String(paisaToBdt(g.pricePerPassengerPaisa)),
          initialPaidBdt: "0",
          paymentMethod: "Cash",
          visaStatus: "Pending",
          seatStatus: "Confirmed",
          notes: "",
        });
        setToast(`Allocated seat cleanly (${json.group.confirmedSeats}/${json.group.totalCapacity}).`);
        await load();
      }
    } finally {
      setAddingMember(false);
    }
  };

  const handleToggleGroupStatus = async (nextStatus: string) => {
    const res = await fetch(`/api/admin/umrah-groups/${g._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      const d = await res.json();
      alert(d.error || "Unable to update group status.");
    } else {
      load();
    }
  };

  const handleTogglePublicSeats = async () => {
    await fetch(`/api/admin/umrah-groups/${g._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ showAvailabilityPublicly: !g.showAvailabilityPublicly }),
    });
    load();
  };

  const handleMemberVisaChange = async (memberId: string, visaStatus: string) => {
    await fetch(`/api/admin/umrah-groups/${g._id}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId, visaStatus }),
    });
    load();
  };

  const handleCancelMember = async (memberId: string, name: string) => {
    if (!window.confirm(`Cancel reservation for ${name}? Their confirmed seat will be released once.`)) {
      return;
    }
    await fetch(`/api/admin/umrah-groups/${g._id}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId, action: "cancel" }),
    });
    load();
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseTitle || !expenseBdt) return;
    await fetch(`/api/admin/umrah-groups/${g._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        addExpense: { title: expenseTitle, amountBdt: Number(expenseBdt) },
      }),
    });
    setExpenseTitle("");
    setExpenseBdt("");
    load();
  };

  const buildManifestReport = () => ({
    filenameBase: `Umrah-Manifest-${g.groupCode}`,
    reportTitle: `Umrah Passenger Manifest — ${g.groupName} (${g.groupCode})`,
    subtitle: `Seats: ${g.bookedSeats}/${g.totalCapacity} Booked | Airline: ${g.airline} ${g.flightNumber} | Total Invoiced: ${formatBdtFromPaisa(f.totalInvoicedPaisa)}`,
    columns: [
      "SL",
      "Passenger Name",
      "Passport",
      "Phone",
      "Agent / Direct",
      "Room",
      "Agreed (BDT)",
      "Paid (BDT)",
      "Due (BDT)",
      "Visa",
      "Seat",
    ],
    rows: filteredMembers.map((m, i) => [
      i + 1,
      m.fullName,
      m.passportDisplay || "-",
      m.phone,
      m.agentName,
      m.roomSharing,
      paisaToBdt(m.agreedPricePaisa),
      paisaToBdt(m.paidPaisa),
      paisaToBdt(m.outstandingPaisa),
      m.visaStatus,
      m.seatStatus,
    ]),
    totalsRow: [
      "",
      `TOTAL (${filteredMembers.length} Pax)`,
      "",
      "",
      "",
      "",
      paisaToBdt(f.totalInvoicedPaisa),
      paisaToBdt(f.totalCollectedPaisa),
      paisaToBdt(f.totalOutstandingPaisa),
      "",
      "",
    ],
  });

  // Circular SVG Seat Meter geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, g.occupancyPct) / 100) * circumference;

  const isClosed = g.status === "Inactive" || g.status === "Archived" || g.availableSeats === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/umrah-groups"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Umrah Groups &amp; Seat Tracker</span>
        </Link>

        {canExport && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => exportToExcelReport(buildManifestReport())}>
              <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
              <span>Manifest Excel</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportToPdfReport(buildManifestReport())}>
              <Download className="h-4 w-4 text-[#EF4444]" />
              <span>Manifest PDF</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => openA4PrintReport(buildManifestReport())}>
              <Printer className="h-4 w-4" />
              <span>Print Manifest</span>
            </Button>
          </div>
        )}
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header + Circular Seat Occupancy Meter matching Screenshot 02 */}
      <div className="grid gap-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#08254A] px-2.5 py-0.5 text-[11px] font-bold text-white">
                {g.groupCode}
              </span>
              <Badge
                variant={
                  g.status === "Active" ? "success" : g.status === "Sold Out" ? "warning" : "neutral"
                }
              >
                {g.status}
              </Badge>
              {data.isSuperAdmin && (
                <button
                  type="button"
                  onClick={() =>
                    handleToggleGroupStatus(g.status === "Inactive" ? "Active" : "Inactive")
                  }
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-0.5 text-[11px] font-bold text-[#08254A] hover:bg-slate-50"
                >
                  {g.status === "Inactive" ? "Activate Batch" : "Set Inactive"}
                </button>
              )}
              <button
                type="button"
                onClick={handleTogglePublicSeats}
                className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${
                  g.showAvailabilityPublicly
                    ? "border-cyan-300 bg-cyan-50 text-[#0891B2]"
                    : "border-[#E2E8F0] text-[#64748B]"
                }`}
              >
                Public Seat Badge: {g.showAvailabilityPublicly ? "Visible" : "Hidden"}
              </button>
            </div>

            <h1 className="mt-2 text-2xl font-extrabold text-[#08254A]">{g.groupName}</h1>
            <p className="text-xs text-[#64748B]">
              {g.packageTitle || "Custom Group"} • {g.departureRoute} / {g.returnRoute}
            </p>
          </div>

          <div className="grid gap-3 rounded-xl bg-[#F4F7FC] p-4 text-xs sm:grid-cols-4">
            <div>
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Travel Period</div>
              <div className="mt-0.5 font-bold text-[#0F172A]">
                {g.departureDate ? new Date(g.departureDate).toLocaleDateString("en-GB") : g.travelMonth}
              </div>
              <div className="text-[10px] text-[#64748B]">{g.durationDays} Days</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Carrier &amp; Flight</div>
              <div className="mt-0.5 font-bold text-[#0F172A]">{g.airline || "-"}</div>
              <div className="text-[10px] text-[#64748B]">{g.flightNumber || g.departureRoute}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Accommodation</div>
              <div className="mt-0.5 font-bold text-[#0F172A] truncate">{g.makkahHotel || "Makkah Hotel"}</div>
              <div className="text-[10px] text-[#64748B] truncate">{g.madinahHotel || g.roomSharing}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Rate / Pax</div>
              <div className="mt-0.5 font-extrabold text-[#2563EB]">
                {formatBdtFromPaisa(g.pricePerPassengerPaisa)}
              </div>
              <div className="text-[10px] text-[#64748B]">{g.roomSharing} Sharing</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              disabled={isClosed}
              data-testid="btn-add-group-member"
              onClick={() => {
                setMemberErr(null);
                setShowAddMember(true);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>
                {g.availableSeats === 0
                  ? "Group Sold Out"
                  : g.status === "Inactive" || g.status === "Archived"
                    ? "Group Locked"
                    : "+ Add Member"}
              </span>
            </Button>

            {data.isSuperAdmin && g.status !== "Archived" && (
              <Button variant="outline" onClick={() => handleToggleGroupStatus("Archived")}>
                Archive Group
              </Button>
            )}
          </div>
        </div>

        {/* Circular Seat Occupancy Meter */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-center">
          <div className="mb-2 flex w-full items-center justify-between text-[11px] font-bold uppercase text-[#64748B]">
            <span>Seat Occupancy Gauge</span>
            <span className="text-[#0891B2]">{g.occupancyPct}% Filled</span>
          </div>

          <div className="relative flex h-36 w-36 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r={radius} stroke="#E2E8F0" strokeWidth="14" fill="none" />
              <circle
                cx="70"
                cy="70"
                r={radius}
                stroke={g.availableSeats === 0 ? "#EF4444" : "#0891B2"}
                strokeWidth="14"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span data-testid="gauge-booked-seats" className="text-3xl font-extrabold text-[#08254A]">
                {g.bookedSeats}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                Booked Seats
              </span>
            </div>
          </div>

          <div className="mt-3 grid w-full grid-cols-3 gap-2 rounded-xl border border-[#E2E8F0] bg-white p-2.5 text-xs">
            <div>
              <div className="text-[10px] text-[#64748B]">Total</div>
              <div className="font-extrabold text-[#08254A]">{g.totalCapacity}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#64748B]">Booked</div>
              <div className="font-extrabold text-[#0891B2]">{g.bookedSeats}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#64748B]">Remaining</div>
              <div
                data-testid="gauge-remaining-seats"
                className={`font-extrabold ${g.availableSeats === 0 ? "text-[#EF4444]" : "text-[#10B981]"}`}
              >
                {g.availableSeats}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Group Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
        {[
          { key: "members", label: `Members (${data.members.length})`, icon: Users },
          { key: "financials", label: "Summary & Financials", icon: PieChart },
          { key: "logs", label: "Activity & Audit Logs", icon: History },
          { key: "hotels", label: "Hotels & Transfers", icon: Building },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? "bg-[#08254A] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "members" && (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search passenger, passport, phone..."
                className="pl-9 text-xs"
              />
            </div>
            <select
              value={visaFilter}
              onChange={(e) => setVisaFilter(e.target.value)}
              className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
            >
              <option value="">All Visa Statuses</option>
              {MEMBER_VISA_STATUSES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <select
              value={payFilter}
              onChange={(e) => setPayFilter(e.target.value)}
              className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
            >
              <option value="">All Payment Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Overdue">Overdue</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <select
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
            >
              <option value="">All Agents &amp; Direct</option>
              {data.agents.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7FC] text-[11px] font-bold uppercase text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">Passenger</th>
                    <th className="px-4 py-3">Passport &amp; Phone</th>
                    <th className="px-4 py-3">Agent / Tier</th>
                    <th className="px-4 py-3">Agreed</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Due</th>
                    <th className="px-4 py-3">Visa Status</th>
                    <th className="px-4 py-3">Seat</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredMembers.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center text-[#64748B]">
                        No members match your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredMembers.map((m) => (
                      <tr key={m._id} className={m.seatStatus === "Cancelled" ? "bg-slate-50 opacity-65" : ""}>
                        <td className="px-4 py-3 font-extrabold text-[#08254A]">{m.fullName}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">{m.passportDisplay || "-"}</div>
                          <div className="text-[11px] text-[#64748B]">{m.phone}</div>
                        </td>
                        <td className="px-4 py-3 text-[11px]">
                          <div className="font-bold">{m.agentName}</div>
                          <div className="text-[#64748B]">{m.packageClass}</div>
                        </td>
                        <td className="px-4 py-3 font-semibold">{formatBdtFromPaisa(m.agreedPricePaisa)}</td>
                        <td className="px-4 py-3 font-bold text-[#10B981]">{formatBdtFromPaisa(m.paidPaisa)}</td>
                        <td className="px-4 py-3 font-extrabold text-[#EF4444]">
                          {formatBdtFromPaisa(m.outstandingPaisa)}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            disabled={m.seatStatus === "Cancelled"}
                            value={m.visaStatus}
                            onChange={(e) => handleMemberVisaChange(m._id, e.target.value)}
                            className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-2 text-[11px] font-semibold"
                          >
                            {MEMBER_VISA_STATUSES.map((v) => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              m.seatStatus === "Confirmed"
                                ? "success"
                                : m.seatStatus === "Waitlist"
                                  ? "blue"
                                  : "neutral"
                            }
                          >
                            {m.seatStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            {canReceivePayment && m.invoiceId && m.outstandingPaisa > 0 && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  setPayInvoice({
                                    _id: m.invoiceId!,
                                    invoiceNumber: m.invoiceNumber,
                                    responsiblePartyName: m.fullName,
                                    serviceCategory: "Umrah",
                                    registrationReference: g.groupCode,
                                    netBilledPaisa: m.agreedPricePaisa,
                                    netPaidPaisa: m.paidPaisa,
                                    outstandingPaisa: m.outstandingPaisa,
                                  })
                                }
                              >
                                <Banknote className="h-3.5 w-3.5" />
                                <span>Pay</span>
                              </Button>
                            )}
                            {m.seatStatus !== "Cancelled" && (
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => handleCancelMember(m._id, m.fullName)}
                                title="Cancel member and release seat"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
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
        </div>
      )}

      {tab === "financials" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <div className="text-[11px] font-bold uppercase text-[#64748B]">Total Invoiced Commitment</div>
              <div className="mt-1 text-2xl font-extrabold text-[#08254A]">
                {formatBdtFromPaisa(f.totalInvoicedPaisa)}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <div className="text-[11px] font-bold uppercase text-[#64748B]">Total Realized Collection</div>
              <div className="mt-1 text-2xl font-extrabold text-[#10B981]">
                {formatBdtFromPaisa(f.totalCollectedPaisa)}
              </div>
              <div className="text-xs text-[#64748B]">{f.collectionPct}% Collected</div>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <div className="text-[11px] font-bold uppercase text-[#64748B]">Net Outstanding Balance</div>
              <div className="mt-1 text-2xl font-extrabold text-[#EF4444]">
                {formatBdtFromPaisa(f.totalOutstandingPaisa)}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <div className="text-[11px] font-bold uppercase text-[#64748B]">Recorded Group Costs</div>
              {f.hasExpenseRecords && f.recordedExpensesPaisa !== null ? (
                <>
                  <div className="mt-1 text-2xl font-extrabold text-[#08254A]">
                    {formatBdtFromPaisa(f.recordedExpensesPaisa)}
                  </div>
                  <div className="text-xs font-bold text-[#2563EB]">
                    Net Result (Collected - Costs):{" "}
                    {formatBdtFromPaisa(f.totalCollectedPaisa - f.recordedExpensesPaisa)}
                  </div>
                </>
              ) : (
                <div className="mt-1 text-xs text-[#64748B]">
                  No operational expense vouchers recorded yet (profit not fabricated).
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="mb-3 text-sm font-extrabold text-[#08254A]">Agent-Wise Collection Breakdown</h3>
              {f.agentBreakdown.length === 0 ? (
                <p className="text-xs text-[#64748B]">No agent-billed allocations in this group.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {f.agentBreakdown.map((ab, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl bg-[#F4F7FC] p-3">
                      <div>
                        <div className="font-bold text-[#08254A]">{ab.agentName}</div>
                        <div className="text-[#64748B]">{ab.count} invoices</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-[#10B981]">{formatBdtFromPaisa(ab.totalCollectedPaisa)}</div>
                        <div className="text-[#EF4444]">Due: {formatBdtFromPaisa(ab.totalOutstandingPaisa)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleAddExpense} className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 text-xs">
              <h3 className="text-sm font-extrabold text-[#08254A]">Record Actual Group Expense Voucher</h3>
              <p className="text-[#64748B]">Optional vendor/ticket/hotel cost entry for true group profitability tracking.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  placeholder="Expense item (e.g., Makkah Hotel Block)"
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Amount (BDT)"
                  value={expenseBdt}
                  onChange={(e) => setExpenseBdt(e.target.value)}
                />
              </div>
              <Button type="submit" size="sm">Record Cost Voucher</Button>
            </form>
          </div>
        </div>
      )}

      {tab === "logs" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-xs">
          <h3 className="mb-3 text-sm font-extrabold text-[#08254A]">Group Activity &amp; Audit Trail</h3>
          <div className="space-y-2.5">
            {data.auditLogs.length === 0 ? (
              <p className="text-[#64748B]">No recorded audit entries yet.</p>
            ) : (
              data.auditLogs.map((l) => (
                <div key={l._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div>
                    <div className="font-bold text-[#0F172A]">{l.summary}</div>
                    <div className="text-[#64748B]">
                      {l.actorEmail} • {new Date(l.createdAt).toLocaleString("en-GB")}
                    </div>
                  </div>
                  <Badge variant="blue">{l.action}</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "hotels" && (
        <div className="grid gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 text-xs sm:grid-cols-2">
          <div className="rounded-xl bg-[#F4F7FC] p-4">
            <div className="font-bold text-[#08254A]">Makkah Accommodation</div>
            <div className="mt-1 text-sm font-extrabold">{g.makkahHotel || "Configured on package"}</div>
            <div className="mt-1 text-[#64748B]">{g.hotelDistance}</div>
          </div>
          <div className="rounded-xl bg-[#F4F7FC] p-4">
            <div className="font-bold text-[#08254A]">Madinah Accommodation</div>
            <div className="mt-1 text-sm font-extrabold">{g.madinahHotel || "Configured on package"}</div>
            <div className="mt-1 text-[#64748B]">Room Sharing: {g.roomSharing}</div>
          </div>
          <div className="rounded-xl bg-[#F4F7FC] p-4 sm:col-span-2">
            <div className="font-bold text-[#08254A]">Flight &amp; Transfer Operations Notes</div>
            <div className="mt-1 text-[#64748B]">
              {g.airline} {g.flightNumber} ({g.departureRoute} / {g.returnRoute}) — {g.internalNotes || "Standard Haramain ground transport included."}
            </div>
          </div>
        </div>
      )}

      {/* Add Member Modal with Live Seat Preview */}
      {showAddMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <form
            onSubmit={handleAddMember}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#08254A]">Add Member &amp; Allocate Seat</h2>
                <p className="text-xs font-bold text-[#0891B2]">
                  Live Seat Preview: After adding → {g.bookedSeats + (memberForm.seatStatus === "Confirmed" ? 1 : 0)}/{g.totalCapacity} booked (
                  {Math.max(0, g.availableSeats - (memberForm.seatStatus === "Confirmed" ? 1 : 0))} remaining)
                </p>
              </div>
              <button type="button" onClick={() => setShowAddMember(false)} className="text-[#64748B]">
                <X className="h-5 w-5" />
              </button>
            </div>

            {memberErr && (
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{memberErr}</span>
              </div>
            )}

            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold">Passenger Full Name *</label>
                <Input required value={memberForm.fullName} onChange={(e) => setMemberForm({ ...memberForm, fullName: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Phone Number *</label>
                <Input required value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Passport Number</label>
                <Input value={memberForm.passportNumber} onChange={(e) => setMemberForm({ ...memberForm, passportNumber: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Seat Allocation Type</label>
                <select
                  value={memberForm.seatStatus}
                  onChange={(e) => setMemberForm({ ...memberForm, seatStatus: e.target.value })}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  <option value="Confirmed">Confirmed Seat</option>
                  <option value="Waitlist">Waitlist</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Financial Responsibility</label>
                <select
                  value={memberForm.responsiblePartyType}
                  onChange={(e) => setMemberForm({ ...memberForm, responsiblePartyType: e.target.value })}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  <option value="Direct Passenger">Direct Passenger</option>
                  <option value="Agent">Agent Responsible</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Associated Agent (If Agent)</label>
                <select
                  value={memberForm.agentId}
                  onChange={(e) => setMemberForm({ ...memberForm, agentId: e.target.value })}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  <option value="">Direct Walk-In</option>
                  {data.agents.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.name} ({a.agentCode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Agreed Package Price (BDT) *</label>
                <Input
                  type="number"
                  required
                  value={memberForm.agreedPriceBdt}
                  onChange={(e) => setMemberForm({ ...memberForm, agreedPriceBdt: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Initial Paid (BDT)</label>
                <Input
                  type="number"
                  value={memberForm.initialPaidBdt}
                  onChange={(e) => setMemberForm({ ...memberForm, initialPaidBdt: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Payment Method</label>
                <select
                  value={memberForm.paymentMethod}
                  onChange={(e) => setMemberForm({ ...memberForm, paymentMethod: e.target.value })}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Visa Status</label>
                <select
                  value={memberForm.visaStatus}
                  onChange={(e) => setMemberForm({ ...memberForm, visaStatus: e.target.value })}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  {MEMBER_VISA_STATUSES.map((vs) => (
                    <option key={vs} value={vs}>
                      {vs}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowAddMember(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={addingMember}>
                {addingMember ? "Allocating..." : "Confirm Member & Create Invoice"}
              </Button>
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
