"use client";

import { useState } from "react";
import Link from "next/link";
import { Plane, MapPin, Utensils, Gift, CheckCircle2, ArrowRight, MessageCircle, CalendarCheck } from "lucide-react";
import { Badge, Button } from "@/components/ui/primitives";
import { BookingModal } from "@/components/forms/BookingModal";
import { buildWhatsAppUrl, formatCurrency, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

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
  coverImage?: string;
  isDemo?: boolean;
}

export function UmrahPackagesClient({
  packages,
  locale,
  whatsappNumber,
}: {
  packages: UmrahPkgDTO[];
  locale: AppLocale;
  whatsappNumber: string;
}) {
  const [category, setCategory] = useState("all");
  const [bookingPkg, setBookingPkg] = useState<UmrahPkgDTO | null>(null);

  const categories = [
    { key: "all", label: locale === "bn" ? "সকল প্যাকেজ" : "All Packages" },
    { key: "14-day", label: locale === "bn" ? "১৪ দিনের প্যাকেজ" : "14-Day Packages" },
    { key: "monthly", label: locale === "bn" ? "মাসিক প্যাকেজ" : "Monthly" },
    { key: "family", label: locale === "bn" ? "ফ্যামিলি" : "Family" },
    { key: "individual", label: locale === "bn" ? "একক" : "Individual" },
    { key: "scheduled", label: locale === "bn" ? "নির্ধারিত গ্রুপ" : "Scheduled Group" },
  ];

  const filtered =
    category === "all" ? packages : packages.filter((p) => p.category === category);

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCategory(c.key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              category === c.key
                ? "bg-[#0057D9] text-white"
                : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-10 text-center text-sm text-[#64748B]">
          {locale === "bn"
            ? "এই ক্যাটাগরিতে কোনো প্যাকেজ নেই। আপনার চাহিদা অনুযায়ী কাস্টম প্যাকেজ তৈরি করুন।"
            : "No packages match this tab right now. Try All Packages or build a Custom Umrah Plan."}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {filtered.map((pkg) => {
            const title = localizeField(pkg.title, locale);
            const waUrl = buildWhatsAppUrl(
              whatsappNumber,
              `Assalamu Alaikum, I would like to book Umrah Package: ${title} (${formatCurrency(pkg.price, pkg.currency, "en")})`
            );

            return (
              <div
                key={pkg._id}
                data-testid={`umrah-card-${pkg.slug}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm"
              >
                <div className="relative h-48 bg-[#062B5B]">
                  {pkg.coverImage && (
                    <img src={pkg.coverImage} alt={title} className="h-full w-full object-cover" />
                  )}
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
                        <span className="text-[11px] font-semibold text-emerald-700">
                          {pkg.availableCapacity} {locale === "bn" ? "আসন" : "capacity"}
                        </span>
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
                      <Button
                        size="sm"
                        onClick={() => setBookingPkg(pkg)}
                        className="h-9 px-2 text-xs"
                      >
                        <CalendarCheck className="h-3.5 w-3.5" />
                        <span>{locale === "bn" ? "বুক" : "Book"}</span>
                      </Button>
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
