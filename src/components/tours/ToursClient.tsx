"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Calendar, Bus, Plane, ArrowRight, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { buildWhatsAppUrl, formatCurrency, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

export interface TourDTO {
  _id: string;
  slug: string;
  category: "domestic" | "international";
  title: LocalizedText;
  destination: LocalizedText;
  route: string;
  duration: LocalizedText;
  transportationType: string;
  hotelDetails: LocalizedText;
  price: number;
  currency: string;
  coverImage?: string;
  isDemo?: boolean;
}

export function ToursClient({
  tours,
  locale,
  whatsappNumber,
  initialCategory = "all",
}: {
  tours: TourDTO[];
  locale: AppLocale;
  whatsappNumber: string;
  initialCategory?: "all" | "domestic" | "international";
}) {
  const [cat, setCat] = useState<"all" | "domestic" | "international">(initialCategory);

  const filtered = cat === "all" ? tours : tours.filter((t) => t.category === cat);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {[
          { key: "all", label: locale === "bn" ? "সকল ট্যুর" : "All Tours" },
          { key: "domestic", label: locale === "bn" ? "দেশীয় ট্যুর (বাংলাদেশ)" : "Domestic Tours" },
          { key: "international", label: locale === "bn" ? "আন্তর্জাতিক ট্যুর" : "International Tours" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setCat(tab.key as "all" | "domestic" | "international")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-colors ${
              cat === tab.key
                ? "bg-[#0057D9] text-white"
                : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tour) => {
          const title = localizeField(tour.title, locale);
          const waHref = buildWhatsAppUrl(
            whatsappNumber,
            `Assalamu Alaikum, I want to book Tour Package: ${title} (${tour.route})`
          );

          return (
            <div
              key={tour._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm"
            >
              <div className="relative h-48 bg-[#062B5B]">
                {tour.coverImage && (
                  <img src={tour.coverImage} alt={title} loading="lazy" className="h-full w-full object-cover" />
                )}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <Badge variant="navy">{tour.category === "domestic" ? "Domestic" : "International"}</Badge>
                  {tour.isDemo && <Badge variant="warning">Sample Rate</Badge>}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="text-xs font-bold text-[#0057D9]">{tour.route}</div>
                <h3 className="mt-1 text-lg font-bold text-[#0F172A]">{title}</h3>

                <div className="mt-3 space-y-1.5 text-xs text-[#64748B]">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#0057D9]" />
                    <span>{localizeField(tour.destination, locale)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#0057D9]" />
                    <span>{localizeField(tour.duration, locale)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {tour.transportationType === "ac-bus" ? (
                      <Bus className="h-4 w-4 text-[#0057D9]" />
                    ) : (
                      <Plane className="h-4 w-4 text-[#0057D9]" />
                    )}
                    <span>{localizeField(tour.hotelDetails, locale)}</span>
                  </div>
                </div>

                <div className="mt-auto pt-5">
                  <div className="mb-3 flex items-baseline justify-between border-t border-[#E2E8F0] pt-4">
                    <span className="text-xs text-[#64748B]">
                      {locale === "bn" ? "প্যাকেজ রেট" : "Package Rate"}
                    </span>
                    <span className="text-xl font-extrabold text-[#0057D9]">
                      {formatCurrency(tour.price, tour.currency, locale)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/${locale}/tours/${tour.slug}`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#0057D9] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#062B5B]"
                    >
                      <span>{locale === "bn" ? "বিস্তারিত" : "View Details"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#15803D] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#166534]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
