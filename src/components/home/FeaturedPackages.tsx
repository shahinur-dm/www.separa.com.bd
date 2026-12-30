"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { Calendar, MapPin, ArrowRight, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import {
  buildWhatsAppUrl,
  formatCurrency,
  localizeField,
  type AppLocale,
  type LocalizedText,
} from "@/lib/utils";

interface PackageSummary {
  _id: string;
  slug: string;
  title: LocalizedText;
  price: number;
  currency?: string;
  coverImage?: string;
  durationDays?: number;
  duration?: LocalizedText;
  makkahDistanceMeters?: number;
  destination?: LocalizedText;
  category?: string;
  isDemo?: boolean;
}

interface FeaturedPackagesProps {
  locale: AppLocale;
  hajjPackages: PackageSummary[];
  umrahPackages: PackageSummary[];
  tourPackages: PackageSummary[];
  whatsappNumber: string;
  title: string;
  subtitle: string;
}

type TabKey = "hajj" | "umrah" | "domestic" | "international";

export function FeaturedPackages({
  locale,
  hajjPackages,
  umrahPackages,
  tourPackages,
  whatsappNumber,
  title,
  subtitle,
}: FeaturedPackagesProps) {
  const [tab, setTab] = useState<TabKey>("umrah");

  const domesticTours = tourPackages.filter((t) => t.category === "domestic");
  const internationalTours = tourPackages.filter((t) => t.category === "international");

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "hajj", label: locale === "bn" ? "হজ ২০২৮" : "Hajj 2028" },
    { key: "umrah", label: locale === "bn" ? "ওমরাহ প্যাকেজ" : "Umrah Packages" },
    { key: "domestic", label: locale === "bn" ? "দেশীয় ট্যুর" : "Domestic Tours" },
    { key: "international", label: locale === "bn" ? "আন্তর্জাতিক ট্যুর" : "International Tours" },
  ];

  const items =
    tab === "hajj"
      ? hajjPackages
      : tab === "umrah"
        ? umrahPackages
        : tab === "domestic"
          ? domesticTours
          : internationalTours;

  const detailBase =
    tab === "hajj" ? `/${locale}/hajj` : tab === "umrah" ? `/${locale}/umrah` : `/${locale}/tours`;

  return (
    <section className="border-y border-[#E2E8F0] bg-[#EFF6FF]/60 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
              {locale === "bn" ? "জনপ্রিয় প্যাকেজসমূহ" : "Curated Programs"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B] sm:text-3xl">{title}</h2>
            <p className="mt-1 text-sm text-[#64748B]">{subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  tab === t.key
                    ? "bg-[#0057D9] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB] hover:text-[#0057D9]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const pkgTitle = localizeField(item.title, locale);
            const waUrl = buildWhatsAppUrl(
              whatsappNumber,
              `Assalamu Alaikum, I am interested in: ${pkgTitle}`
            );

            return (
              <ScrollReveal
                key={item._id}
                delay={0.05}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#2563EB] hover:shadow-xl"
              >
                <Link href={`${detailBase}/${item.slug}`} className="flex flex-1 flex-col">
                  <div className="relative h-48 overflow-hidden bg-[#062B5B]">
                    {item.coverImage && (
                      <Image
                        src={item.coverImage}
                        alt={pkgTitle}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute left-3 top-3 flex gap-2">
                      {item.isDemo && (
                        <Badge variant="warning">
                          {locale === "bn" ? "নমুনা প্যাকেজ" : "Sample Reference"}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-bold text-[#0F172A] line-clamp-2 transition-colors group-hover:text-[#0057D9]">
                      {pkgTitle}
                    </h3>

                    <div className="mt-3 space-y-1.5 text-xs text-[#64748B]">
                      {(item.durationDays || item.duration) && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[#0057D9]" />
                          <span>
                            {item.durationDays
                              ? `${item.durationDays} ${locale === "bn" ? "দিন" : "Days"}`
                              : localizeField(item.duration, locale)}
                          </span>
                        </div>
                      )}
                      {item.makkahDistanceMeters !== undefined && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[#0057D9]" />
                          <span>
                            {locale === "bn"
                              ? `মক্কা হারাম থেকে ~${item.makkahDistanceMeters} মিটার`
                              : `Makkah: ~${item.makkahDistanceMeters}m from Haram`}
                          </span>
                        </div>
                      )}
                      {item.destination && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[#0057D9]" />
                          <span>{localizeField(item.destination, locale)}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-auto pt-5">
                      <div className="flex items-baseline justify-between border-t border-[#E2E8F0] pt-4">
                        <span className="text-xs font-medium text-[#64748B]">
                          {locale === "bn" ? "প্যাকেজ মূল্য" : "Package Fare"}
                        </span>
                        <span className="text-xl font-extrabold text-[#0057D9]">
                          {formatCurrency(item.price, item.currency || "BDT", locale)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>

                <div className="grid grid-cols-2 gap-2.5 px-5 pb-5">
                  <Link
                    href={`${detailBase}/${item.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0057D9] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#062B5B]"
                  >
                    <span>{locale === "bn" ? "বিস্তারিত" : "View Details"}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#15803D] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#166534]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
