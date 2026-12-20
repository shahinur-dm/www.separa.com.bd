"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plane,
  MapPin,
  Utensils,
  Gift,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  CalendarCheck,
  RotateCcw,
} from "lucide-react";
import { Badge, Button } from "@/components/ui/primitives";
import { BookingModal } from "@/components/forms/BookingModal";
import { buildWhatsAppUrl, formatCurrency, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

export interface UmrahPkgDTO {
  _id: string;
  slug: string;
  title: LocalizedText;
  category: string;
  travelMonth: LocalizedText;
  durationDays: number;
  airline: LocalizedText;
  flightType: string;
  makkahHotel: LocalizedText;
  madinahHotel: LocalizedText;
  makkahDistanceMeters: number;
  madinahDistanceMeters: number;
  bengaliMealInfo: LocalizedText;
  breakfastIncluded: boolean;
  lunchIncluded: boolean;
  dinnerIncluded: boolean;
  umrahTraining: boolean;
  cityTourZiyarah: boolean;
  daeeGuide: boolean;
  giftPack: boolean;
  airportTransfer: boolean;
  visaSupport: boolean;
  price: number;
  currency: string;
  availableCapacity: number;
  publicDepartures?: Array<{
    groupCode: string;
    groupName: string;
    departureDate?: string | null;
    availableSeats: number;
    isSoldOut: boolean;
  }>;
  coverImage?: string;
  isDemo?: boolean;
}

export interface UmrahSearchFilterValues {
  month?: string;
  packageSlug?: string;
  duration?: string;
  distance?: string;
  priceRange?: string;
  category?: string;
}

export function UmrahPackagesClient({
  packages,
  locale,
  whatsappNumber,
  initialFilters,
}: {
  packages: UmrahPkgDTO[];
  locale: AppLocale;
  whatsappNumber: string;
  initialFilters?: UmrahSearchFilterValues;
}) {
  const [category, setCategory] = useState(initialFilters?.category || "all");
  const [bookingPkg, setBookingPkg] = useState<UmrahPkgDTO | null>(null);

  const filterSig = JSON.stringify(initialFilters || {});
  useEffect(() => {
    setCategory(initialFilters?.category || "all");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterSig]);

  const categories = [
    { key: "all", label: locale === "bn" ? "সকল প্যাকেজ" : "All Packages" },
    { key: "14-day", label: locale === "bn" ? "১৪ দিনের প্যাকেজ" : "14-Day Packages" },
    { key: "monthly", label: locale === "bn" ? "মাসিক প্যাকেজ" : "Monthly" },
    { key: "family", label: locale === "bn" ? "ফ্যামিলি" : "Family" },
    { key: "individual", label: locale === "bn" ? "একক" : "Individual" },
    { key: "scheduled", label: locale === "bn" ? "নির্ধারিত গ্রুপ" : "Scheduled Group" },
  ];

  const hasQueryFilters = Boolean(
    initialFilters?.month ||
      initialFilters?.packageSlug ||
      initialFilters?.duration ||
      initialFilters?.distance ||
      initialFilters?.priceRange
  );

  const filtered = useMemo(() => {
    return packages.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (initialFilters?.month) {
        const m = `${p.travelMonth?.en || ""} ${p.travelMonth?.bn || ""}`.toLowerCase();
        if (!m.includes(initialFilters.month.toLowerCase())) return false;
      }
      if (initialFilters?.packageSlug && p.slug !== initialFilters.packageSlug) return false;
      if (initialFilters?.duration && String(p.durationDays) !== initialFilters.duration) return false;
      if (initialFilters?.distance === "0-500" && p.makkahDistanceMeters > 500) return false;
      if (initialFilters?.distance === "0-800" && p.makkahDistanceMeters > 800) return false;
      if (initialFilters?.priceRange === "under-160k" && p.price > 160000) return false;
      if (initialFilters?.priceRange === "160k-plus" && p.price < 160000) return false;
      return true;
    });
  }, [packages, category, initialFilters]);

  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                category === c.key
                  ? "bg-[#0057D9] text-white shadow-xs"
                  : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs font-bold text-[#64748B]">
          <span>
            {locale === "bn"
              ? `মোট ${filtered.length}টি প্যাকেজ`
              : `Showing ${filtered.length} of ${packages.length} packages`}
          </span>
          {hasQueryFilters && (
            <Link
              href={`/${locale}/umrah#results`}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] px-3 py-1.5 text-[#0057D9] hover:bg-[#DBEAFE]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "রিসেট" : "Clear Filters"}</span>
            </Link>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-10 text-center text-sm text-[#64748B]">
          <p>
            {locale === "bn"
              ? "এই ফিল্টার বা ক্যাটাগরিতে কোনো প্যাকেজ নেই। আপনার চাহিদা অনুযায়ী কাস্টম প্যাকেজ তৈরি করুন।"
              : "No Umrah packages match the selected filters. Reset filters or build a Custom Umrah Plan."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${locale}/umrah#results`}
              onClick={() => setCategory("all")}
              className="rounded-xl bg-[#0057D9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#062B5B]"
            >
              {locale === "bn" ? "সকল ওমরাহ প্যাকেজ দেখুন" : "View All Umrah Packages"}
            </Link>
            <Link
              href={`/${locale}/umrah/customize`}
              className="rounded-xl border border-[#0057D9] px-5 py-2.5 text-xs font-bold text-[#0057D9] hover:bg-[#EFF6FF]"
            >
              {locale === "bn" ? "কাস্টম ওমরাহ তৈরি করুন" : "Open Custom Umrah Builder"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {filtered.map((pkg, idx) => {
            const title = localizeField(pkg.title, locale);
            const waUrl = buildWhatsAppUrl(
              whatsappNumber,
              `Assalamu Alaikum, I would like to book Umrah Package: ${title} (${formatCurrency(pkg.price, pkg.currency, "en")})`
            );

            return (
              <ScrollReveal
                key={pkg._id}
                delay={Math.min(idx * 0.05, 0.25)}
                className="h-full"
              >
                <div
                  data-testid={`umrah-card-${pkg.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-52 overflow-hidden bg-[#062B5B]">
                    <Image
                      src={pkg.coverImage || "/images/demo/hero-umrah.webp"}
                      alt={title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <Badge variant="navy">{pkg.durationDays} {locale === "bn" ? "দিন" : "Days"}</Badge>
                      {pkg.isDemo && <Badge variant="warning">Sample Reference</Badge>}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="text-xs font-semibold text-[#0057D9]">
                      {localizeField(pkg.travelMonth, locale)}
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-[#0F172A]">{title}</h3>

                    <div className="mt-4 space-y-2 text-xs text-[#64748B]">
                      <div className="flex items-center gap-2">
                        <Plane className="h-4 w-4 shrink-0 text-[#0057D9]" />
                        <span>
                          {localizeField(pkg.airline, locale)} ({pkg.flightType === "direct" ? "Direct" : "Transit"})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-[#0057D9]" />
                        <span>
                          Makkah: {pkg.makkahDistanceMeters}m • Madinah: {pkg.madinahDistanceMeters}m
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Utensils className="h-4 w-4 shrink-0 text-[#0057D9]" />
                        <span>{localizeField(pkg.bengaliMealInfo, locale)}</span>
                      </div>
                    </div>

                    {/* Special Inclusions Pills */}
                    <div className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
                      {pkg.umrahTraining && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2 py-1 font-medium text-[#062B5B]">
                          <CheckCircle2 className="h-3 w-3 text-[#0057D9]" /> Training
                        </span>
                      )}
                      {pkg.cityTourZiyarah && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2 py-1 font-medium text-[#062B5B]">
                          <CheckCircle2 className="h-3 w-3 text-[#0057D9]" /> Ziyarah
                        </span>
                      )}
                      {pkg.daeeGuide && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2 py-1 font-medium text-[#062B5B]">
                          <CheckCircle2 className="h-3 w-3 text-[#0057D9]" /> Da&apos;ee Guide
                        </span>
                      )}
                      {pkg.giftPack && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2 py-1 font-medium text-[#062B5B]">
                          <Gift className="h-3 w-3 text-[#0057D9]" /> Shukran Gift Pack
                        </span>
                      )}
                    </div>

                    <div className="mt-auto pt-5">
                      <div className="mb-3 flex items-baseline justify-between border-t border-[#E2E8F0] pt-4">
                        <div>
                          <span className="block text-[11px] text-[#64748B]">
                            {locale === "bn" ? "প্যাকেজ মূল্য" : "Package Fare"}
                          </span>
                          {pkg.publicDepartures && pkg.publicDepartures.length > 0 ? (
                            pkg.publicDepartures[0]?.isSoldOut ? (
                              <span
                                data-testid={`umrah-soldout-${pkg.slug}`}
                                className="inline-block rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-bold text-red-700"
                              >
                                {locale === "bn" ? "আসন পূর্ণ (Sold Out)" : "Sold Out"}
                              </span>
                            ) : (
                              <span
                                data-testid={`umrah-seats-${pkg.slug}`}
                                className="text-[11px] font-semibold text-emerald-700"
                              >
                                {pkg.publicDepartures[0]?.availableSeats}{" "}
                                {locale === "bn" ? "টি সিট খালি" : "seats available"}
                              </span>
                            )
                          ) : (
                            <span className="text-[11px] font-semibold text-emerald-700">
                              {pkg.availableCapacity} {locale === "bn" ? "আসন" : "capacity"}
                            </span>
                          )}
                        </div>
                        <span className="text-xl font-extrabold text-[#0057D9]">
                          {formatCurrency(pkg.price, pkg.currency, locale)}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <Link
                          href={`/${locale}/umrah/${pkg.slug}`}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E2E8F0] px-2.5 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#EFF6FF]"
                        >
                          <span>{locale === "bn" ? "বিস্তারিত" : "Details"}</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                        {pkg.publicDepartures &&
                        pkg.publicDepartures.length > 0 &&
                        pkg.publicDepartures.every((d) => d.isSoldOut) ? (
                          <Button
                            size="sm"
                            disabled
                            className="h-9 cursor-not-allowed bg-slate-200 px-2 text-xs text-slate-500"
                          >
                            <span>{locale === "bn" ? "পূর্ণ" : "Sold Out"}</span>
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => setBookingPkg(pkg)}
                            className="h-9 px-2 text-xs"
                          >
                            <CalendarCheck className="h-3.5 w-3.5" />
                            <span>{locale === "bn" ? "বুক" : "Book"}</span>
                          </Button>
                        )}
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-[#15803D] px-2 text-xs font-bold text-white hover:bg-[#166534]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WA</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      )}

      <BookingModal
        open={!!bookingPkg}
        onClose={() => setBookingPkg(null)}
        bookingType="umrah"
        itemId={bookingPkg?._id}
        itemSlug={bookingPkg?.slug}
        itemTitle={bookingPkg ? localizeField(bookingPkg.title, locale) : ""}
        sourcePage={`/${locale}/umrah`}
        locale={locale}
      />
    </>
  );
}
