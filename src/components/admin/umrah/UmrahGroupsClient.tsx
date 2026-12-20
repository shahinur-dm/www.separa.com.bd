"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  Plus,
  Printer,
  Search,
  Users,
  X,
  AlertCircle,
} from "lucide-react";
import { UMRAH_GROUP_STATUSES } from "@/lib/finance/constants";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa, paisaToBdt } from "@/lib/finance/money";
import {
  exportToExcelReport,
  exportToPdfReport,
  openA4PrintReport,
} from "@/lib/finance/exports";

interface UmrahGroupRow {
  _id: string;
  groupCode: string;
  groupName: string;
  packageSlug: string;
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
  roomSharing: string;
  pricePerPassengerPaisa: number;
  totalCapacity: number;
  confirmedSeats: number;
  availableSeats: number;
  occupancyPct: number;
  totalBilledPaisa: number;
  totalCollectedPaisa: number;
  totalOutstandingPaisa: number;
  status: string;
  showAvailabilityPublicly: boolean;
}

export function UmrahGroupsClient({ canExport }: { canExport: boolean }) {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [summary, setSummary] = useState({
    totalGroups: 0,
    activeGroups: 0,
    totalScheduledSeats: 0,
    totalBookedSeats: 0,
    availableSeats: 0,
    occupancyPct: 0,
    totalBilledPaisa: 0,
    totalCollectedPaisa: 0,
    totalOutstandingPaisa: 0,
  });
  const [items, setItems] = useState<UmrahGroupRow[]>([]);
  const [packages, setPackages] = useState<
    Array<{
      _id: string;
      slug: string;
      title: { en: string };
      travelMonth: { en: string };
      durationDays: number;
      airline: { en: string };
      makkahHotel: { en: string };
      madinahHotel: { en: string };
      price: number;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [packageFilter, setPackageFilter] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [form, setForm] = useState({
    groupName: "",
    groupCode: "",
    packageSlug: "",
    travelMonth: "December 2026",
    departureDate: "",
    returnDate: "",
    durationDays: "14",
    airline: "Saudia",
    flightNumber: "SV-805",
    departureRoute: "DAC - JED",
    returnRoute: "MED - DAC",
    makkahHotel: "",
    madinahHotel: "",
    roomSharing: "Quad",
    pricePerPassengerBdt: "175000",
    totalCapacity: "40",
    status: "Active",
    showAvailabilityPublicly: false,
    internalNotes: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q) qs.set("q", q);
      if (statusFilter) qs.set("status", statusFilter);
      if (packageFilter) qs.set("packageSlug", packageFilter);
      const res = await fetch(`/api/admin/umrah-groups?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setIsSuperAdmin(Boolean(d.isSuperAdmin));
        setSummary(d.summary);
        setItems(d.items || []);
        setPackages(d.packages || []);
      }
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, packageFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/umrah-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (!res.ok) {
        setErr(d.error || "Failed to create Umrah group.");
      } else {
        setShowCreate(false);
        setForm({
          groupName: "",
          groupCode: "",
          packageSlug: "",
          travelMonth: "December 2026",
          departureDate: "",
          returnDate: "",
          durationDays: "14",
          airline: "Saudia",
          flightNumber: "SV-805",
          departureRoute: "DAC - JED",
          returnRoute: "MED - DAC",
          makkahHotel: "",
          madinahHotel: "",
          roomSharing: "Quad",
          pricePerPassengerBdt: "175000",
          totalCapacity: "40",
          status: "Active",
          showAvailabilityPublicly: false,
          internalNotes: "",
        });
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (groupId: string) => {
    const res = await fetch("/api/admin/umrah-groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cloneFromGroupId: groupId }),
    });
    if (res.ok) load();
  };

  const buildReport = () => ({
    filenameBase: `Umrah-Groups-Seat-Report-${new Date().toISOString().slice(0, 10)}`,
    reportTitle: "Umrah Groups & Seat Tracker Report",
    subtitle: `Active Groups: ${summary.activeGroups} | Capacity: ${summary.totalBookedSeats}/${summary.totalScheduledSeats} (${summary.occupancyPct}%)`,
    columns: [
      "Group Code",
      "Group Name",
      "Package",
      "Flight",
      "Total Cap",
      "Booked",
      "Available",
      "Occupancy %",
      "Billed (BDT)",
      "Collected (BDT)",
      "Outstanding (BDT)",
      "Status",
    ],
    rows: items.map((g) => [
      g.groupCode,
      g.groupName,
      g.packageTitle || "-",
      `${g.airline} ${g.flightNumber}`.trim(),
      g.totalCapacity,
      g.confirmedSeats,
      g.availableSeats,
      `${g.occupancyPct}%`,
      paisaToBdt(g.totalBilledPaisa),
      paisaToBdt(g.totalCollectedPaisa),
      paisaToBdt(g.totalOutstandingPaisa),
      g.status,
    ]),
    totalsRow: [
      "TOTAL",
      `${items.length} Groups`,
      "",
      "",
      summary.totalScheduledSeats,
      summary.totalBookedSeats,
      summary.availableSeats,
      `${summary.occupancyPct}%`,
      paisaToBdt(summary.totalBilledPaisa),
      paisaToBdt(summary.totalCollectedPaisa),
      paisaToBdt(summary.totalOutstandingPaisa),
      "",
    ],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0891B2]">
            Umrah Operations • Seat Capacity &amp; Collections
          </span>
          <h1 className="text-2xl font-extrabold text-[#08254A]">
            Umrah Groups Registry &amp; Seat Tracker
          </h1>
          <p className="text-xs text-[#64748B]">
            Real-time group occupancy meters, concurrency-safe seat locks, and centralized collection summaries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          <Button size="sm" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" />
            <span>+ Create New Umrah Group</span>
          </Button>
        </div>
      </div>

      {/* Role-Scoped Access Notice */}
      <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs text-[#64748B]">
        <Lock className="h-4 w-4 shrink-0 text-[#08254A]" />
        <span>
          <strong>Role-Scoped Access Control:</strong>{" "}
          {isSuperAdmin
            ? "Super Admin access active — Inactive and Archived Umrah groups are visible."
            : "Inactive and Archived groups are restricted strictly to Super Admin accounts; inactive groups block new member entry."}
        </span>
      </div>

      {/* 4 Summary Cards matching Screenshot 01 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#08254A] bg-white p-5 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Active Operations</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#08254A]">{summary.totalGroups}</span>
            <span className="text-xs font-semibold text-[#64748B]">Groups</span>
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            {summary.activeGroups} Active • {summary.totalScheduledSeats} Scheduled Seats
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#0891B2] bg-white p-5 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Pax Booked</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#0891B2]">{summary.totalBookedSeats}</span>
            <span className="text-xs font-bold text-[#10B981]">/ {summary.occupancyPct}% Rate</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0891B2]"
              style={{ width: `${Math.min(100, summary.occupancyPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#2563EB] bg-white p-5 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Remaining Capacity</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#2563EB]">{summary.availableSeats}</span>
            <span className="text-xs font-semibold text-[#64748B]">Seats Open</span>
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            Across all visible scheduled departures
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#10B981] bg-white p-5 shadow-xs">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Collections &amp; Dues</div>
          <div className="mt-1 text-2xl font-extrabold text-[#10B981]">
            {formatBdtFromPaisa(summary.totalCollectedPaisa)}
          </div>
          <div className="mt-1 text-xs font-semibold text-[#EF4444]">
            Outstanding Due: {formatBdtFromPaisa(summary.totalOutstandingPaisa)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search group code, title, airline..."
            className="pl-9 text-xs"
          />
        </div>
        <select
          value={packageFilter}
          onChange={(e) => setPackageFilter(e.target.value)}
          className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
        >
          <option value="">All Linked Packages</option>
          {packages.map((p) => (
            <option key={p._id} value={p.slug}>
              {p.title?.en}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-[#E2E8F0] px-3 text-xs font-semibold"
        >
          <option value="">All Accessible Statuses</option>
          {UMRAH_GROUP_STATUSES.filter(
            (st) => isSuperAdmin || (st !== "Inactive" && st !== "Archived")
          ).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Registry Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Group Identifier &amp; Code</th>
                <th className="px-4 py-3">Package &amp; Hotels</th>
                <th className="px-4 py-3">Flight Window</th>
                <th className="px-4 py-3 min-w-[200px]">Seat Allocation</th>
                <th className="px-4 py-3">Rate / Pax</th>
                <th className="px-4 py-3">Collected / Billed</th>
                <th className="px-4 py-3">Outstanding</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-[#64748B]">
                    Loading Umrah groups...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-[#64748B]">
                    No Umrah groups created yet. Click &ldquo;+ Create New Umrah Group&rdquo; to schedule a batch.
                  </td>
                </tr>
              ) : (
                items.map((g) => (
                  <tr key={g._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/umrah-groups/${g._id}`}
                        className="font-extrabold text-[#08254A] hover:text-[#2563EB] hover:underline"
                      >
                        {g.groupName}
                      </Link>
                      <div className="text-[11px] font-semibold text-[#0891B2]">{g.groupCode}</div>
                    </td>
                    <td className="px-4 py-3 text-[11px]">
                      <div className="font-bold text-[#0F172A]">{g.packageTitle || "Custom Umrah"}</div>
                      <div className="text-[#64748B]">{g.makkahHotel || g.travelMonth}</div>
                    </td>
                    <td className="px-4 py-3 text-[11px]">
                      <div className="font-semibold">
                        {g.departureDate ? new Date(g.departureDate).toLocaleDateString("en-GB") : g.travelMonth}
                      </div>
                      <div className="text-[#64748B]">
                        {g.airline} {g.flightNumber} ({g.departureRoute})
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-[#0891B2]">{g.confirmedSeats} Booked</span>
                        <span className="text-[#64748B]">
                          {g.totalCapacity} Cap ({g.availableSeats} Open)
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${
                            g.availableSeats === 0 ? "bg-[#EF4444]" : "bg-[#0891B2]"
                          }`}
                          style={{ width: `${Math.min(100, g.occupancyPct)}%` }}
                        />
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#64748B]">{g.occupancyPct}% Occupancy</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#0F172A]">
                      {formatBdtFromPaisa(g.pricePerPassengerPaisa)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#10B981]">
                        {formatBdtFromPaisa(g.totalCollectedPaisa)}
                      </div>
                      <div className="text-[10px] text-[#64748B]">
                        Billed: {formatBdtFromPaisa(g.totalBilledPaisa)}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-extrabold text-[#EF4444]">
                      {formatBdtFromPaisa(g.totalOutstandingPaisa)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          g.status === "Active"
                            ? "success"
                            : g.status === "Sold Out"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {g.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Link
                          href={`/admin/umrah-groups/${g._id}`}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#EFF6FF] px-3 py-1.5 text-[11px] font-bold text-[#2563EB] hover:bg-blue-100"
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>Details</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDuplicate(g._id)}
                          title="Duplicate configuration without passengers"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Umrah Group Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <form
            onSubmit={handleCreateGroup}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-extrabold text-[#08254A]">Create New Umrah Group</h2>
              <button type="button" onClick={() => setShowCreate(false)} className="text-[#64748B]">
                <X className="h-5 w-5" />
              </button>
            </div>

            {err && (
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span>{err}</span>
              </div>
            )}

            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold">Group Name *</label>
                <Input
                  required
                  value={form.groupName}
                  onChange={(e) => setForm({ ...form, groupName: e.target.value })}
                  placeholder="e.g., December Umrah Batch 2026"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Group Code (Auto if blank)</label>
                <Input
                  value={form.groupCode}
                  onChange={(e) => setForm({ ...form, groupCode: e.target.value })}
                  placeholder="UMR-2026-DEC"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Linked Public Umrah Package</label>
                <select
                  value={form.packageSlug}
                  onChange={(e) => {
                    const pkg = packages.find((p) => p.slug === e.target.value);
                    setForm({
                      ...form,
                      packageSlug: e.target.value,
                      travelMonth: pkg?.travelMonth?.en || form.travelMonth,
                      durationDays: pkg ? String(pkg.durationDays) : form.durationDays,
                      airline: pkg?.airline?.en || form.airline,
                      makkahHotel: pkg?.makkahHotel?.en || form.makkahHotel,
                      madinahHotel: pkg?.madinahHotel?.en || form.madinahHotel,
                      pricePerPassengerBdt: pkg ? String(pkg.price) : form.pricePerPassengerBdt,
                    });
                  }}
                  className="flex h-10 w-full rounded-xl border border-[#E2E8F0] px-3 font-semibold"
                >
                  <option value="">Independent / Select Package</option>
                  {packages.map((p) => (
                    <option key={p._id} value={p.slug}>
                      {p.title?.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold">Travel Month</label>
                <Input value={form.travelMonth} onChange={(e) => setForm({ ...form, travelMonth: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Departure Date</label>
                <Input type="date" value={form.departureDate} onChange={(e) => setForm({ ...form, departureDate: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Return Date</label>
                <Input type="date" value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Airline &amp; Flight No</label>
                <div className="flex gap-2">
                  <Input value={form.airline} onChange={(e) => setForm({ ...form, airline: e.target.value })} placeholder="Airline" />
                  <Input value={form.flightNumber} onChange={(e) => setForm({ ...form, flightNumber: e.target.value })} placeholder="SV-805" />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold">Routes (Out / Return)</label>
                <div className="flex gap-2">
                  <Input value={form.departureRoute} onChange={(e) => setForm({ ...form, departureRoute: e.target.value })} />
                  <Input value={form.returnRoute} onChange={(e) => setForm({ ...form, returnRoute: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold">Makkah Hotel</label>
                <Input value={form.makkahHotel} onChange={(e) => setForm({ ...form, makkahHotel: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Madinah Hotel</label>
                <Input value={form.madinahHotel} onChange={(e) => setForm({ ...form, madinahHotel: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block font-bold">Total Seat Capacity *</label>
                <Input
                  type="number"
                  required
                  min={1}
                  value={form.totalCapacity}
                  onChange={(e) => setForm({ ...form, totalCapacity: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Rate / Passenger (BDT) *</label>
                <Input
                  type="number"
                  required
                  min={0}
                  value={form.pricePerPassengerBdt}
                  onChange={(e) => setForm({ ...form, pricePerPassengerBdt: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2 pt-2 font-bold sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.showAvailabilityPublicly}
                  onChange={(e) => setForm({ ...form, showAvailabilityPublicly: e.target.checked })}
                  className="h-4 w-4 accent-[#0891B2]"
                />
                <span>Show seat count / Sold Out status publicly on linked Umrah Package card</span>
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Creating..." : "Create Umrah Group"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
