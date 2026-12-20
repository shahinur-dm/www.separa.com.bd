"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Landmark,
  MoonStar,
  Palmtree,
  Briefcase,
  Plane,
  CalendarCheck,
  MessageSquare,
  Building2,
  FileText,
  Images,
  Wallet,
  TrendingUp,
  AlertTriangle,
  Banknote,
  HeartPulse,
  Globe,
  Users,
  Clock,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import { Badge, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa } from "@/lib/finance/money";

interface DashboardPayload {
  isPersistentDb: boolean;
  canViewFinance: boolean;
  stats: {
    totalHajjPackages: number;
    totalUmrahPackages: number;
    totalTourPackages: number;
    activeJobListings: number;
    activeAirTickets: number;
    activeMedicalServices: number;
    newBookingRequests: number;
    newInquiries: number;
    totalJobApplications: number;
    totalEmployerDemands: number;
    pendingCustomQuotes: number;
    totalHajjRegistrations: number;
    confirmedHajjRegistrations: number;
    totalHajjQuota: number;
    availableHajjQuota: number;
    activeUmrahGroups: number;
    totalUmrahPassengers: number;
    totalUmrahSeats: number;
    bookedUmrahSeats: number;
    availableUmrahSeats: number;
    totalMediaAssets: number;
    whatsappClicksCount: number;
    defaultHajjYear: string;
  };
  financials: {
    totalBilledPaisa: number;
    totalCollectionPaisa: number;
    totalOutstandingPaisa: number;
    todaysCollectionPaisa: number;
    monthlyCollectionPaisa: number;
    totalOverduePaisa: number;
    agentReceivablesPaisa: number;
    directPassengerReceivablesPaisa: number;
    upcomingFlightDuesPaisa: number;
    serviceCounts: {
      visaProcessing: number;
      ticket: number;
      medical: number;
      visitVisa: number;
    };
  } | null;
  charts: {
    monthlyCollectionVsDue: Array<{
      month: string;
      collectionBdt: number;
      billedBdt: number;
      dueBdt: number;
    }>;
    serviceWiseDue: Array<{ name: string; outstandingBdt: number; unpaidCount: number }>;
    hajjInstallmentProgress: Array<{ name: string; valueBdt: number; color: string }>;
    hajjProgressSummary: { contractedPaisa: number; collectedPaisa: number; duePaisa: number; pct: number };
    umrahSeatOccupancy: Array<{ name: string; booked: number; available: number; capacity: number }>;
    bookingTrends: Array<{ month: string; bookings: number }>;
    serviceBillingVsCollection: Array<{ service: string; billedBdt: number; collectedBdt: number }>;
  } | null;
  operationalTables: {
    recentPayments: Array<{
      _id: string;
      receiptNumber: string;
      responsiblePartyName: string;
      serviceCategory: string;
      amountPaisa: number;
      paymentMethod: string;
      paymentDate: string;
    }>;
    pendingInstallments: Array<{
      _id: string;
      hajjRegistrationId: string | null;
      invoiceNumber: string;
      responsiblePartyName: string;
      outstandingPaisa: number;
    }>;
    upcomingDeparturesWithDues: Array<{
      _id: string;
      invoiceNumber: string;
      responsiblePartyName: string;
      serviceCategory: string;
      flightDate: string;
      outstandingPaisa: number;
      riskLevel: string;
    }>;
    overdueCustomers: Array<{
      _id: string;
      invoiceNumber: string;
      responsiblePartyName: string;
      serviceCategory: string;
      outstandingPaisa: number;
      dueDays: number | null;
    }>;
    recentHajjRegistrations: Array<{
      _id: string;
      referenceNumber: string;
      fullName: string;
      hajjYear: string;
      lifecycleStatus: string;
      outstandingPaisa: number;
    }>;
    recentUmrahGroups: Array<{
      _id: string;
      groupCode: string;
      groupName: string;
      totalCapacity: number;
      confirmedSeats: number;
      status: string;
    }>;
  };
  recentBookings: Array<{
    _id: string;
    referenceNumber: string;
    bookingType: string;
    customerName: string;
    itemTitle: string;
    status: string;
  }>;
  recentActivities: Array<{
    _id: string;
    actorEmail: string;
    action: string;
    module: string;
    summary: string;
    createdAt: string;
  }>;
}

const PIE_COLORS = ["#10B981", "#EF4444"];

export function DashboardClient() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [period, setPeriod] = useState("all");
  const [hajjYear, setHajjYear] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const load = useCallback(async () => {
    const qs = new URLSearchParams();
    if (period) qs.set("period", period);
    if (hajjYear) qs.set("hajjYear", hajjYear);
    if (period === "custom") {
      if (fromDate) qs.set("fromDate", fromDate);
      if (toDate) qs.set("toDate", toDate);
    }
    const res = await fetch(`/api/admin/dashboard?${qs.toString()}`);
    if (res.ok) setData(await res.json());
  }, [period, hajjYear, fromDate, toDate]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      </div>
    );
  }

  const s = data.stats;
  const fin = data.financials;

  const cmsOperationalCards = [
    { label: `Hajj (${s.defaultHajjYear}) Packages`, value: s.totalHajjPackages, href: "/admin/hajj-packages", color: "text-[#7C3AED] bg-violet-50", icon: Landmark },
    { label: "Confirmed / Total Hajj", value: `${s.confirmedHajjRegistrations} / ${s.totalHajjRegistrations}`, href: "/admin/hajj-registrations", color: "text-[#7C3AED] bg-violet-50", icon: Landmark },
    { label: "Available Hajj Quota", value: `${s.availableHajjQuota} / ${s.totalHajjQuota}`, href: "/admin/hajj-registrations", color: "text-[#2563EB] bg-blue-50", icon: Users },
    { label: "Active Umrah Groups", value: s.activeUmrahGroups, href: "/admin/umrah-groups", color: "text-[#0891B2] bg-cyan-50", icon: MoonStar },
    { label: "Umrah Booked / Capacity", value: `${s.bookedUmrahSeats} / ${s.totalUmrahSeats}`, href: "/admin/umrah-groups", color: "text-[#0891B2] bg-cyan-50", icon: Users },
    { label: "Available Umrah Seats", value: s.availableUmrahSeats, href: "/admin/umrah-groups", color: "text-[#10B981] bg-emerald-50", icon: MoonStar },
    { label: "Umrah Packages", value: s.totalUmrahPackages, href: "/admin/umrah-packages", color: "text-[#0891B2] bg-cyan-50", icon: MoonStar },
    { label: "Tour Packages", value: s.totalTourPackages, href: "/admin/tour-packages", color: "text-[#10B981] bg-emerald-50", icon: Palmtree },
    { label: "Active Overseas Jobs", value: s.activeJobListings, href: "/admin/jobs", color: "text-[#2563EB] bg-blue-50", icon: Briefcase },
    { label: "Active Air Ticket Fares", value: s.activeAirTickets, href: "/admin/air-tickets", color: "text-[#0891B2] bg-cyan-50", icon: Plane },
    { label: "Medical Services", value: s.activeMedicalServices, href: "/admin/medical-support", color: "text-[#10B981] bg-emerald-50", icon: HeartPulse },
    { label: "New Booking Requests", value: s.newBookingRequests, href: "/admin/bookings", color: "text-[#F59E0B] bg-amber-50", icon: CalendarCheck },
    { label: "New Inquiries", value: s.newInquiries, href: "/admin/inquiries", color: "text-[#2563EB] bg-blue-50", icon: MessageSquare },
    { label: "Job Applications", value: s.totalJobApplications, href: "/admin/job-applications", color: "text-[#2563EB] bg-blue-50", icon: FileText },
    { label: "Employer Demands", value: s.totalEmployerDemands, href: "/admin/employer-demands", color: "text-[#08254A] bg-slate-100", icon: Building2 },
    { label: "Pending Custom Quotes", value: s.pendingCustomQuotes, href: "/admin/custom-requests", color: "text-[#F59E0B] bg-amber-50", icon: FileText },
    { label: "Media Library Images", value: s.totalMediaAssets, href: "/admin/media-library", color: "text-[#7C3AED] bg-violet-50", icon: Images },
    { label: "Visa / Visit Visa Dues", value: fin ? `${fin.serviceCounts.visaProcessing} / ${fin.serviceCounts.visitVisa}` : "Restricted", href: "/admin/finance/due-list?serviceCategory=Visa%20Processing", color: "text-[#2563EB] bg-blue-50", icon: Globe },
  ];

  return (
    <div className="space-y-6">
      {!data.isPersistentDb && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Operating in Demonstration In-Memory Database Mode (`USE_IN_MEMORY_DB=true`). Connect persistent MongoDB for permanent financial retention.
          </span>
        </div>
      )}

      {/* Header & Global Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#08254A] to-[#2563EB] p-4 sm:p-6 text-white shadow-md">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
            Shukran Air International &amp; SEPARA Overseas
          </span>
          <h1 className="mt-1 text-2xl font-extrabold">
            Administrative Dashboard &amp; Financial Control Center
          </h1>
          <p className="mt-0.5 text-xs text-blue-100">
            Live database receivables, seat inventory, Hajj quota, and operational telemetry (BDT • Asia/Dhaka).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="blue" className="border-white/20 bg-white/15 text-white">
            WhatsApp Click Analytics: {s.whatsappClicksCount}
          </Badge>
          <select
            aria-label="Dashboard Date Period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="h-9 rounded-xl border border-white/25 bg-white/15 px-3 text-xs font-bold text-white outline-none"
          >
            <option value="all" className="text-[#0F172A]">All Time</option>
            <option value="today" className="text-[#0F172A]">Today</option>
            <option value="yesterday" className="text-[#0F172A]">Yesterday</option>
            <option value="week" className="text-[#0F172A]">This Week</option>
            <option value="month" className="text-[#0F172A]">This Month</option>
            <option value="year" className="text-[#0F172A]">This Year</option>
            <option value="custom" className="text-[#0F172A]">Custom Date Range</option>
          </select>

          <select
            aria-label="Dashboard Hajj Year"
            value={hajjYear}
            onChange={(e) => setHajjYear(e.target.value)}
            className="h-9 rounded-xl border border-white/25 bg-white/15 px-3 text-xs font-bold text-white outline-none"
          >
            <option value="" className="text-[#0F172A]">Active Hajj ({s.defaultHajjYear})</option>
            <option value="2028" className="text-[#0F172A]">Hajj 2028</option>
            <option value="2027" className="text-[#0F172A]">Hajj 2027</option>
          </select>

          {period === "custom" && (
            <div className="flex gap-1.5">
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-9 w-36 border-white/30 bg-white text-xs text-[#0F172A]"
              />
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-9 w-36 border-white/30 bg-white text-xs text-[#0F172A]"
              />
            </div>
          )}
        </div>
      </div>

      {/* Section 04 Financial KPI Overview (9 Cards) */}
      {data.canViewFinance && fin && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
              Financial Overview (Calculated From Live Transactions)
            </h2>
            <Link
              href="/admin/finance/due-list"
              className="text-xs font-bold text-[#2563EB] hover:underline"
            >
              Open Master Due List →
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {[
              { label: "Total Billed", val: fin.totalBilledPaisa, border: "border-l-[#08254A]", text: "text-[#08254A]", href: "/admin/finance/due-list", icon: Wallet },
              { label: "Total Collection", val: fin.totalCollectionPaisa, border: "border-l-[#10B981]", text: "text-[#10B981]", href: "/admin/finance/payments", icon: TrendingUp },
              { label: "Total Outstanding Due", val: fin.totalOutstandingPaisa, border: "border-l-[#EF4444]", text: "text-[#EF4444]", href: "/admin/finance/due-list?dueState=outstanding", icon: AlertTriangle },
              { label: "Today's Collection", val: fin.todaysCollectionPaisa, border: "border-l-[#10B981]", text: "text-[#10B981]", href: "/admin/finance/payments", icon: Banknote },
              { label: "Monthly Collection", val: fin.monthlyCollectionPaisa, border: "border-l-[#2563EB]", text: "text-[#2563EB]", href: "/admin/finance/payments", icon: Banknote },
              { label: "Total Overdue", val: fin.totalOverduePaisa, border: "border-l-[#F59E0B]", text: "text-[#F59E0B]", href: "/admin/finance/due-list?paymentStatus=Overdue", icon: Clock },
              { label: "Agent Receivables", val: fin.agentReceivablesPaisa, border: "border-l-[#7C3AED]", text: "text-[#7C3AED]", href: "/admin/finance/due-list?groupBy=agent", icon: Users },
              { label: "Direct Passenger Dues", val: fin.directPassengerReceivablesPaisa, border: "border-l-[#0891B2]", text: "text-[#0891B2]", href: "/admin/finance/due-list?partyType=Direct%20Passenger", icon: Users },
              { label: "Upcoming Flight Dues", val: fin.upcomingFlightDuesPaisa, border: "border-l-[#EF4444]", text: "text-[#EF4444]", href: "/admin/finance/due-list?dueState=upcoming7d", icon: Plane },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <Link
                  key={k.label}
                  href={k.href}
                  className={`flex items-center justify-between rounded-2xl border border-[#E2E8F0] border-l-4 ${k.border} bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md`}
                >
                  <div>
                    <div className="text-[11px] font-bold text-[#64748B]">{k.label}</div>
                    <div className={`mt-1 text-lg font-extrabold ${k.text}`}>
                      {formatBdtFromPaisa(k.val)}
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F7FC] text-[#08254A]">
                    <Icon className="h-4 w-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 6 Recharts Interactive Visualizations */}
      {data.canViewFinance && data.charts && (
        <section className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {/* Chart 1: Monthly Collection vs Outstanding Due */}
          <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
              1. Monthly Collection vs Outstanding Due
            </h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.monthlyCollectionVsDue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="collectionBdt" name="Collected" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="dueBdt" name="Outstanding" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Service-wise Due Distribution (7 Services) */}
          <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
              2. Service-wise Due Distribution
            </h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.serviceWiseDue} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis dataKey="name" type="category" width={92} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="outstandingBdt" name="Due (BDT)" fill="#2563EB" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Hajj Installment Collection Progress */}
          <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
                3. Hajj Installment Progress
              </h3>
              <span className="text-xs font-extrabold text-[#7C3AED]">
                {data.charts.hajjProgressSummary.pct}% Collected
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.charts.hajjInstallmentProgress}
                    dataKey="valueBdt"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {data.charts.hajjInstallmentProgress.map((entry, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Umrah Seat Occupancy */}
          <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
              4. Umrah Seat Occupancy by Group
            </h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.umrahSeatOccupancy}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="booked" stackId="a" name="Booked" fill="#0891B2" />
                  <Bar dataKey="available" stackId="a" name="Available" fill="#E2E8F0" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Booking Trends */}
          <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
              5. Public Booking Inquiry Trends
            </h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts.bookingTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="bookings" name="Bookings" stroke="#7C3AED" fill="#EDE9FE" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 6: Service-wise Billing and Collection */}
          <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
              6. Service-wise Billing &amp; Collection
            </h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.serviceBillingVsCollection}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="service" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="billedBdt" name="Billed" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="collectedBdt" name="Collected" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      )}

      {/* Operational & Preserved CMS Cards */}
      <section className="space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
          Operational Overview &amp; CMS Modules
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          {cmsOperationalCards.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.label}
                href={c.href}
                className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs transition-all hover:border-[#2563EB] hover:shadow-md"
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate text-[11px] font-semibold text-[#64748B]">{c.label}</div>
                  <div className="mt-1 text-lg font-extrabold text-[#08254A]">{c.value}</div>
                </div>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${c.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Operational Tables */}
      <section className="grid gap-6 lg:grid-cols-2">
        {data.canViewFinance && (
          <>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#08254A]">Recent Payments</h3>
                <Link href="/admin/finance/payments" className="text-xs font-bold text-[#2563EB] hover:underline">
                  All Receipts
                </Link>
              </div>
              <div className="space-y-2 text-xs">
                {data.operationalTables.recentPayments.length === 0 ? (
                  <p className="text-[#64748B]">No recent payments recorded.</p>
                ) : (
                  data.operationalTables.recentPayments.map((p) => (
                    <div key={p._id} className="flex items-center justify-between rounded-xl bg-emerald-50/50 p-3">
                      <div>
                        <div className="font-bold text-[#08254A]">
                          {p.responsiblePartyName} • {p.receiptNumber}
                        </div>
                        <div className="text-[#64748B]">
                          {p.serviceCategory} • {p.paymentMethod}
                        </div>
                      </div>
                      <span className="font-extrabold text-[#10B981]">
                        {formatBdtFromPaisa(p.amountPaisa)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#EF4444]">
                  Upcoming Departures &amp; Overdue Dues
                </h3>
                <Link
                  href="/admin/finance/due-list?dueState=upcoming7d"
                  className="text-xs font-bold text-[#EF4444] hover:underline"
                >
                  Open Alerts
                </Link>
              </div>
              <div className="space-y-2 text-xs">
                {data.operationalTables.upcomingDeparturesWithDues.length === 0 &&
                data.operationalTables.overdueCustomers.length === 0 ? (
                  <p className="text-[#64748B]">No upcoming flight risks or overdue receivables.</p>
                ) : (
                  <>
                    {data.operationalTables.upcomingDeparturesWithDues.map((u) => (
                      <div key={u._id} className="flex items-center justify-between rounded-xl bg-red-50 p-3">
                        <div>
                          <div className="font-bold text-[#08254A]">{u.responsiblePartyName}</div>
                          <div className="text-[#EF4444]">
                            {u.invoiceNumber} • {u.riskLevel === "critical_72h" ? "CRITICAL <72h" : "Flight <7d"}
                          </div>
                        </div>
                        <span className="font-extrabold text-[#EF4444]">
                          {formatBdtFromPaisa(u.outstandingPaisa)}
                        </span>
                      </div>
                    ))}
                    {data.operationalTables.overdueCustomers.slice(0, 4).map((o) => (
                      <div key={o._id} className="flex items-center justify-between rounded-xl bg-amber-50 p-3">
                        <div>
                          <div className="font-bold text-[#08254A]">{o.responsiblePartyName}</div>
                          <div className="text-[#B45309]">
                            {o.invoiceNumber} • {o.dueDays} days overdue
                          </div>
                        </div>
                        <span className="font-extrabold text-[#EF4444]">
                          {formatBdtFromPaisa(o.outstandingPaisa)}
                        </span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </>
        )}

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#08254A]">Recent Hajj Registrations &amp; Installments</h3>
            <Link href="/admin/hajj-registrations" className="text-xs font-bold text-[#7C3AED] hover:underline">
              Open Registry
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {data.operationalTables.recentHajjRegistrations.length === 0 ? (
              <p className="text-[#64748B]">No Hajj registrations yet.</p>
            ) : (
              data.operationalTables.recentHajjRegistrations.map((h) => (
                <Link
                  key={h._id}
                  href={`/admin/hajj-registrations/${h._id}`}
                  className="flex items-center justify-between rounded-xl bg-[#F4F7FC] p-3 hover:bg-violet-50"
                >
                  <div>
                    <div className="font-bold text-[#08254A]">
                      {h.fullName} • {h.referenceNumber}
                    </div>
                    <div className="text-[#64748B]">Hajj {h.hajjYear || s.defaultHajjYear}</div>
                  </div>
                  <div className="text-right">
                    <Badge variant="blue">{h.lifecycleStatus || "Pre-Registered"}</Badge>
                    {data.canViewFinance && (
                      <div className="mt-1 font-bold text-[#EF4444]">
                        Due: {formatBdtFromPaisa(h.outstandingPaisa || 0)}
                      </div>
                    )}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#08254A]">Recent Umrah Groups &amp; Seats</h3>
            <Link href="/admin/umrah-groups" className="text-xs font-bold text-[#0891B2] hover:underline">
              Seat Tracker
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {data.operationalTables.recentUmrahGroups.length === 0 ? (
              <p className="text-[#64748B]">No Umrah groups created yet.</p>
            ) : (
              data.operationalTables.recentUmrahGroups.map((ug) => (
                <Link
                  key={ug._id}
                  href={`/admin/umrah-groups/${ug._id}`}
                  className="flex items-center justify-between rounded-xl bg-cyan-50/50 p-3 hover:bg-cyan-50"
                >
                  <div>
                    <div className="font-bold text-[#08254A]">{ug.groupName}</div>
                    <div className="text-[#64748B]">{ug.groupCode}</div>
                  </div>
                  <div className="text-right">
                    <Badge variant={ug.status === "Sold Out" ? "warning" : "success"}>{ug.status}</Badge>
                    <div className="mt-1 font-bold text-[#0891B2]">
                      {ug.confirmedSeats} / {ug.totalCapacity} seats
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Preserved Recent Bookings & Recent Admin Activities */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#08254A]">Recent Booking Requests</h3>
            <Link href="/admin/bookings" className="text-xs font-bold text-[#2563EB] hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {data.recentBookings.length === 0 ? (
              <p className="text-[#64748B]">No booking submissions yet.</p>
            ) : (
              data.recentBookings.map((b) => (
                <div key={b._id} className="flex items-center justify-between rounded-xl bg-[#EFF6FF]/50 p-3">
                  <div>
                    <div className="font-bold text-[#08254A]">
                      {b.customerName} • {b.referenceNumber}
                    </div>
                    <div className="text-[#64748B]">{b.itemTitle}</div>
                  </div>
                  <Badge variant="blue">{b.status}</Badge>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#08254A]">Recent Administrative Activity</h3>
            <Link href="/admin/activity-logs" className="text-xs font-bold text-[#2563EB] hover:underline">
              Full Audit Log
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {data.recentActivities.length === 0 ? (
              <p className="text-[#64748B]">No recorded admin actions yet.</p>
            ) : (
              data.recentActivities.map((a) => (
                <div key={a._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div>
                    <div className="font-bold text-[#0F172A]">{a.summary}</div>
                    <div className="text-[#64748B]">
                      {a.actorEmail} • {a.module}
                    </div>
                  </div>
                  <Badge variant="neutral">{a.action}</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
