"use client";

import { useEffect, useState } from "react";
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
} from "lucide-react";
import { Badge } from "@/components/ui/primitives";

interface DashboardPayload {
  stats: {
    totalHajjPackages: number;
    totalUmrahPackages: number;
    totalTourPackages: number;
    activeJobListings: number;
    activeAirTickets: number;
    newBookingRequests: number;
    newInquiries: number;
    totalJobApplications: number;
    totalEmployerDemands: number;
    pendingCustomQuotes: number;
    totalHajjRegistrations: number;
    totalMediaAssets: number;
    whatsappClicksCount: number;
    defaultHajjYear: string;
  };
  recentBookings: Array<{
    _id: string;
    referenceNumber: string;
    bookingType: string;
    customerName: string;
    itemTitle: string;
    status: string;
  }>;
  recentInquiries: Array<{
    _id: string;
    referenceNumber: string;
    name: string;
    serviceInterest: string;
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

export function DashboardClient() {
  const [data, setData] = useState<DashboardPayload | null>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data) {
    return <div className="py-12 text-center text-sm text-[#64748B]">Loading live database statistics...</div>;
  }

  const s = data.stats;

  const cards = [
    { label: `Hajj (${s.defaultHajjYear}) Packages`, value: s.totalHajjPackages, href: "/admin/hajj-packages", icon: Landmark },
    { label: "Umrah Packages", value: s.totalUmrahPackages, href: "/admin/umrah-packages", icon: MoonStar },
    { label: "Tour Packages", value: s.totalTourPackages, href: "/admin/tour-packages", icon: Palmtree },
    { label: "Active Overseas Jobs", value: s.activeJobListings, href: "/admin/jobs", icon: Briefcase },
    { label: "Active Air Ticket Fares", value: s.activeAirTickets, href: "/admin/air-tickets", icon: Plane },
    { label: "New Booking Requests", value: s.newBookingRequests, href: "/admin/bookings", icon: CalendarCheck },
    { label: "New Inquiries", value: s.newInquiries, href: "/admin/inquiries", icon: MessageSquare },
    { label: "Job Applications", value: s.totalJobApplications, href: "/admin/job-applications", icon: FileText },
    { label: "Employer Demands", value: s.totalEmployerDemands, href: "/admin/employer-demands", icon: Building2 },
    { label: "Pending Custom Quotes", value: s.pendingCustomQuotes, href: "/admin/custom-requests", icon: FileText },
    { label: "Hajj Registrations", value: s.totalHajjRegistrations, href: "/admin/hajj-registrations", icon: Landmark },
    { label: "Media Library Images", value: s.totalMediaAssets, href: "/admin/media-library", icon: Images },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062B5B]">Administrative Dashboard</h1>
          <p className="text-sm text-[#64748B]">
            Live MongoDB metrics across all public services, bookings, recruitment, and media.
          </p>
        </div>
        <Badge variant="blue">WhatsApp Click Analytics: {s.whatsappClicksCount}</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-shadow hover:border-[#2563EB] hover:shadow-md"
            >
              <div>
                <div className="text-xs font-semibold text-[#64748B]">{c.label}</div>
                <div className="mt-1 text-2xl font-extrabold text-[#062B5B]">{c.value}</div>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0057D9]">
                <Icon className="h-5 w-5" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-[#062B5B]">Recent Booking Requests</h2>
            <Link href="/admin/bookings" className="text-xs font-bold text-[#0057D9] hover:underline">View All</Link>
          </div>
          <div className="space-y-2.5 text-xs">
            {data.recentBookings.length === 0 ? (
              <p className="text-[#64748B]">No booking submissions yet.</p>
            ) : (
              data.recentBookings.map((b) => (
                <div key={b._id} className="flex items-center justify-between rounded-xl bg-[#EFF6FF]/50 p-3">
                  <div>
                    <div className="font-bold text-[#062B5B]">{b.customerName} • {b.referenceNumber}</div>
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
            <h2 className="font-bold text-[#062B5B]">Recent Administrative Activity</h2>
            <Link href="/admin/activity-logs" className="text-xs font-bold text-[#0057D9] hover:underline">Full Audit Log</Link>
          </div>
          <div className="space-y-2.5 text-xs">
            {data.recentActivities.length === 0 ? (
              <p className="text-[#64748B]">No recorded admin actions yet.</p>
            ) : (
              data.recentActivities.map((a) => (
                <div key={a._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div>
                    <div className="font-bold text-[#0F172A]">{a.summary}</div>
                    <div className="text-[#64748B]">{a.actorEmail} • {a.module}</div>
                  </div>
                  <Badge variant="neutral">{a.action}</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
