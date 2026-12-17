"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plane,
  MessageCircle,
  Share2,
  Copy,
  Check,
  Eye,
  X,
  CalendarCheck,
  RotateCcw,
} from "lucide-react";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";
import { BookingModal } from "@/components/forms/BookingModal";
import {
  buildWhatsAppUrl,
  formatCurrency,
  formatDate,
  localizeField,
  type AppLocale,
  type LocalizedText,
} from "@/lib/utils";

export interface AirTicketDTO {
  _id: string;
  category: "expat" | "umrah";
  airlineCode: string;
  airlineName: LocalizedText;
  origin: string;
  destination: string;
  route: string;
  tripType: "one-way" | "return";
  departureDate?: string | null;
  departureTime?: string;
  returnDate?: string | null;
  returnTime?: string;
  availableDatesLabel?: LocalizedText;
  groupCapacity: number;
  availableSeats: number;
  specialFare: number;
  currency: string;
  bookingStatus: "available" | "limited" | "sold-out";
  notes?: LocalizedText;
  isDemo?: boolean;
}

export function AirTicketsClient({
  tickets,
  locale,
  whatsappNumber,
  initialCategory = "all",
  initialOrigin = "",
  initialDestination = "",
  initialDepartureDate = "",
  initialReturnDate = "",
  initialAirline = "",
  initialRoute = "",
}: {
  tickets: AirTicketDTO[];
  locale: AppLocale;
  whatsappNumber: string;
  initialCategory?: "all" | "expat" | "umrah";
  initialOrigin?: string;
  initialDestination?: string;
  initialDepartureDate?: string;
  initialReturnDate?: string;
  initialAirline?: string;
  initialRoute?: string;
}) {
  const [categoryTab, setCategoryTab] = useState<"all" | "expat" | "umrah">(initialCategory);
  const [airlineFilter, setAirlineFilter] = useState(initialAirline || "all");
  const [routeFilter, setRouteFilter] = useState(initialRoute || "all");
  const [originFilter, setOriginFilter] = useState(initialOrigin || "");
  const [destFilter, setDestFilter] = useState(initialDestination || "");
  const [dateFilter, setDateFilter] = useState(initialDepartureDate || "");
  const [returnFilter, setReturnFilter] = useState(initialReturnDate || "");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [detailTicket, setDetailTicket] = useState<AirTicketDTO | null>(null);
  const [bookingTicket, setBookingTicket] = useState<AirTicketDTO | null>(null);

  useEffect(() => {
    setCategoryTab(initialCategory);
    setAirlineFilter(initialAirline || "all");
    setRouteFilter(initialRoute || "all");
    setOriginFilter(initialOrigin || "");
    setDestFilter(initialDestination || "");
    setDateFilter(initialDepartureDate || "");
    setReturnFilter(initialReturnDate || "");
  }, [
    initialCategory,
    initialAirline,
    initialRoute,
    initialOrigin,
    initialDestination,
    initialDepartureDate,
    initialReturnDate,
  ]);

  const airlines = useMemo(
    () => Array.from(new Set(tickets.map((t) => t.airlineCode))),
    [tickets]
  );
  const routes = useMemo(
    () => Array.from(new Set(tickets.map((t) => t.route))),
    [tickets]
  );

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (categoryTab !== "all" && t.category !== categoryTab) return false;
      if (airlineFilter !== "all" && t.airlineCode !== airlineFilter) return false;
      if (routeFilter !== "all" && t.route !== routeFilter) return false;
      if (originFilter && t.origin !== originFilter) return false;
      if (destFilter && t.destination !== destFilter) return false;
      if (dateFilter && t.departureDate) {
        if (!t.departureDate.startsWith(dateFilter)) return false;
      }
      if (returnFilter && t.returnDate) {
        if (!t.returnDate.startsWith(returnFilter)) return false;
      }
      return true;
    });
  }, [
    tickets,
    categoryTab,
    airlineFilter,
    routeFilter,
    originFilter,
    destFilter,
    dateFilter,
    returnFilter,
  ]);

  const hasFilters = Boolean(
    categoryTab !== "all" ||
      airlineFilter !== "all" ||
      routeFilter !== "all" ||
      originFilter ||
      destFilter ||
      dateFilter ||
      returnFilter
  );

  const resetAll = () => {
    setCategoryTab("all");
    setAirlineFilter("all");
    setRouteFilter("all");
    setOriginFilter("");
    setDestFilter("");
    setDateFilter("");
    setReturnFilter("");
  };

  const buildTicketWaMessage = (t: AirTicketDTO) => {
    const pageUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/${locale}/air-tickets?route=${encodeURIComponent(t.route)}`
        : "";
    const catLabel = t.category === "expat" ? "Expat Special Fare" : "Umrah Special Fare";
    const travelDate = t.departureDate
      ? formatDate(t.departureDate, "en")
      : localizeField(t.availableDatesLabel, "en");
    return [
      `Assalamu Alaikum, I want to book an Air Ticket:`,
      `Category: ${catLabel}`,
      `Airline: ${t.airlineName.en} (${t.airlineCode})`,
      `Route: ${t.route} (${t.tripType})`,
      `Travel Date: ${travelDate}`,
      `Fare: ${formatCurrency(t.specialFare, t.currency, "en")}`,
      pageUrl ? `Link: ${pageUrl}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleCopyLink = async (t: AirTicketDTO) => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/${locale}/air-tickets?route=${encodeURIComponent(t.route)}&tab=${t.category}`
        : "";
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(t._id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleShareLink = async (t: AirTicketDTO) => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/${locale}/air-tickets?route=${encodeURIComponent(t.route)}&tab=${t.category}`
        : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: `${t.airlineName.en} ${t.route}`, url });
      } else {
        await handleCopyLink(t);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2" role="tablist">
          {[
            { key: "expat", label: locale === "bn" ? "প্রবাসী স্পেশাল ফেয়ার" : "Expat Special Fare" },
            { key: "umrah", label: locale === "bn" ? "ওমরাহ স্পেশাল ফেয়ার" : "Umrah Special Fare" },
            { key: "all", label: locale === "bn" ? "সকল ফ্লাইট" : "All Special Fares" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={categoryTab === tab.key}
              onClick={() => setCategoryTab(tab.key as "all" | "expat" | "umrah")}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-colors ${
                categoryTab === tab.key
                  ? "bg-[#0057D9] text-white shadow-sm"
                  : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-bold text-[#64748B]">
          {locale === "bn"
            ? `মোট ${filtered.length}টি নির্ধারিত সময়সূচি`
            : `Showing ${filtered.length} of ${tickets.length} schedules`}
        </span>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/50 p-4 sm:grid-cols-4">
        <Select value={airlineFilter} onChange={(e) => setAirlineFilter(e.target.value)} aria-label="Filter by airline">
          <option value="all">{locale === "bn" ? "সব এয়ারলাইন্স" : "All Airlines"}</option>
          {airlines.map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </Select>
        <Select value={routeFilter} onChange={(e) => setRouteFilter(e.target.value)} aria-label="Filter by route">
          <option value="all">{locale === "bn" ? "সব রুট" : "All Routes"}</option>
          {routes.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
        <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} aria-label="Filter by departure date" />
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetAll} className="w-full">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{locale === "bn" ? "ফিল্টার রিসেট" : "Reset Filters"}</span>
          </Button>
          {hasFilters && (
            <Link
              href={`/${locale}/air-tickets#results`}
              className="sr-only"
            >
              Clear query filters
            </Link>
          )}
        </div>
      </div>

      {/* Desktop Schedule Table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-sm lg:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#062B5B] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-4 py-4">Category &amp; Airline</th>
              <th className="px-4 py-4">Route</th>
              <th className="px-4 py-4">Schedule &amp; Seats</th>
              <th className="px-4 py-4">Special Fare</th>
              <th className="px-4 py-4 text-right">Instant Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-[#64748B]">
                  <p>No ticket schedules match your filters.</p>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="mt-3 rounded-xl bg-[#0057D9] px-4 py-2 text-xs font-bold text-white"
                  >
                    {locale === "bn" ? "সব ফ্লাইট দেখুন" : "Show All Schedules"}
                  </button>
                </td>
              </tr>
            ) : (
              filtered.map((t) => {
                const waHref = buildWhatsAppUrl(whatsappNumber, buildTicketWaMessage(t));
                return (
                  <tr key={t._id} className="hover:bg-[#EFF6FF]/40">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] font-extrabold text-[#0057D9]">
                          {t.airlineCode}
                        </span>
                        <div>
                          <div className="font-bold text-[#062B5B]">
                            {t.category === "expat" ? "Expat Special Fare" : "Umrah Special Fare"}
                          </div>
                          <div className="text-xs text-[#64748B]">{localizeField(t.airlineName, locale)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-bold text-[#0F172A]">{t.route}</div>
                      <div className="text-xs uppercase text-[#64748B]">{t.tripType}</div>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <div className="font-semibold text-[#0F172A]">
                        {t.departureDate
                          ? `${formatDate(t.departureDate, locale)} ${t.departureTime || ""}`
                          : localizeField(t.availableDatesLabel, locale)}
                      </div>
                      <div className="text-[#64748B]">
                        {localizeField(t.availableDatesLabel, locale)} • {t.availableSeats}/{t.groupCapacity} seats
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-lg font-extrabold text-[#0057D9]">
                        {formatCurrency(t.specialFare, t.currency, locale)}
                      </div>
                      {t.isDemo && <Badge variant="warning">Sample Rate</Badge>}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#15803D] px-3 text-xs font-bold text-white hover:bg-[#166534]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp Book</span>
                        </a>
                        <Button size="sm" variant="secondary" onClick={() => setDetailTicket(t)} className="h-8 px-2.5 text-xs">
                          <Eye className="h-3.5 w-3.5" />
                          <span>Details</span>
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleShareLink(t)} className="h-8 px-2.5 text-xs" aria-label="Share schedule">
                          <Share2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleCopyLink(t)} className="h-8 px-2.5 text-xs" aria-label="Copy link">
                          {copiedId === t._id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-4 lg:hidden">
        {filtered.map((t) => (
          <div key={t._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="blue">{t.category === "expat" ? "Expat" : "Umrah"}</Badge>
                <h3 className="mt-1.5 text-lg font-bold text-[#062B5B]">
                  {t.route} ({t.airlineCode})
                </h3>
                <p className="text-xs text-[#64748B]">{localizeField(t.airlineName, locale)}</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-extrabold text-[#0057D9]">
                  {formatCurrency(t.specialFare, t.currency, locale)}
                </div>
                {t.isDemo && <Badge variant="warning">Sample</Badge>}
              </div>
            </div>
            <p className="mt-2 text-xs text-[#64748B]">
              {localizeField(t.availableDatesLabel, locale)} • {t.availableSeats} seats available
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={buildWhatsAppUrl(whatsappNumber, buildTicketWaMessage(t))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#15803D] px-3 text-xs font-bold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Book</span>
              </a>
              <Button size="sm" variant="outline" onClick={() => setDetailTicket(t)}>
                View Details
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleCopyLink(t)}>
                {copiedId === t._id ? "Copied!" : "Copy Link"}
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Dialog */}
      {detailTicket && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[70] flex items-center justify-center bg-[#062B5B]/60 p-4">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setDetailTicket(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-[#64748B] hover:bg-[#EFF6FF]"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-[#0057D9]">
              <Plane className="h-5 w-5" />
              <span className="text-xs font-bold uppercase">{detailTicket.category} Special Fare</span>
            </div>
            <h3 className="mt-2 text-xl font-extrabold text-[#062B5B]">
              {localizeField(detailTicket.airlineName, locale)} ({detailTicket.airlineCode}) — {detailTicket.route}
            </h3>
            <div className="mt-4 space-y-2 rounded-xl bg-[#EFF6FF]/60 p-4 text-sm">
              <div><strong>Trip Type:</strong> {detailTicket.tripType}</div>
              <div><strong>Schedule:</strong> {localizeField(detailTicket.availableDatesLabel, locale)}</div>
              {detailTicket.departureDate && (
                <div><strong>Departure:</strong> {formatDate(detailTicket.departureDate, locale)} {detailTicket.departureTime}</div>
              )}
              {detailTicket.returnDate && (
                <div><strong>Return:</strong> {formatDate(detailTicket.returnDate, locale)} {detailTicket.returnTime}</div>
              )}
              <div><strong>Group Capacity:</strong> {detailTicket.availableSeats} / {detailTicket.groupCapacity} seats</div>
              <div><strong>Special Fare:</strong> {formatCurrency(detailTicket.specialFare, detailTicket.currency, locale)}</div>
              {detailTicket.notes && <div><strong>Note:</strong> {localizeField(detailTicket.notes, locale)}</div>}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                onClick={() => {
                  const t = detailTicket;
                  setDetailTicket(null);
                  setBookingTicket(t);
                }}
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Request Seat Reservation</span>
              </Button>
              <a
                href={buildWhatsAppUrl(whatsappNumber, buildTicketWaMessage(detailTicket))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#15803D] px-4 text-sm font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Book</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <BookingModal
        open={!!bookingTicket}
        onClose={() => setBookingTicket(null)}
        bookingType="air-ticket"
        itemId={bookingTicket?._id}
        itemTitle={
          bookingTicket
            ? `${bookingTicket.airlineCode} ${bookingTicket.route} (${formatCurrency(bookingTicket.specialFare, bookingTicket.currency, "en")})`
            : ""
        }
        sourcePage={`/${locale}/air-tickets`}
        locale={locale}
      />
    </div>
  );
}
