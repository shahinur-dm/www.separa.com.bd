"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play, ArrowRight, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

export interface BannerDTO {
  _id: string;
  badgeText?: LocalizedText;
  heading: LocalizedText;
  description?: LocalizedText;
  desktopImage: string;
  mobileImage?: string;
  primaryCtaLabel?: LocalizedText;
  primaryCtaUrl?: string;
  secondaryCtaLabel?: LocalizedText;
  secondaryCtaUrl?: string;
  whatsappMessage?: LocalizedText;
}

interface HeroSliderProps {
  banners: BannerDTO[];
  locale: AppLocale;
  whatsappNumber: string;
}

export function HeroSlider({ banners, locale, whatsappNumber }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = banners.length;

  useEffect(() => {
    if (paused || count <= 1) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, count]);

  if (count === 0) return null;
  const active = banners[index]!;

  const primaryHref = active.primaryCtaUrl?.startsWith("http")
    ? active.primaryCtaUrl
    : `/${locale}${active.primaryCtaUrl || "/hajj"}`;

  const isSecondaryWhatsapp = active.secondaryCtaUrl === "whatsapp" || !active.secondaryCtaUrl;
  const secondaryHref = isSecondaryWhatsapp
    ? buildWhatsAppUrl(
        whatsappNumber,
        localizeField(active.whatsappMessage, locale, localizeField(active.heading, locale))
      )
    : active.secondaryCtaUrl!.startsWith("http")
      ? active.secondaryCtaUrl!
      : `/${locale}${active.secondaryCtaUrl}`;

  return (
    <section
      aria-label="Featured Services Slider"
      className="relative overflow-hidden bg-[#062B5B] text-white"
    >
      <div className="relative mx-auto min-h-[460px] max-w-7xl px-4 py-14 sm:min-h-[520px] sm:py-20 lg:flex lg:items-center">
        {/* Background Slide Image */}
        <img
          src={active.desktopImage}
          alt={localizeField(active.heading, locale)}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-35 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#062B5B] via-[#062B5B]/85 to-[#0057D9]/45" />

        <div className="relative z-10 max-w-3xl space-y-5">
          {active.badgeText && (
            <span className="inline-flex items-center rounded-full border border-blue-300/35 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-100 backdrop-blur-xs">
              {localizeField(active.badgeText, locale)}
            </span>
          )}

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            {localizeField(active.heading, locale)}
          </h1>

          {active.description && (
            <p className="max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg">
              {localizeField(active.description, locale)}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={primaryHref}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0057D9] shadow-lg transition-colors hover:bg-[#EFF6FF]"
            >
              <span>{localizeField(active.primaryCtaLabel, locale, "Explore Packages")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {isSecondaryWhatsapp ? (
              <a
                href={secondaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-[#15803D] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-[#166534]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{localizeField(active.secondaryCtaLabel, locale, "WhatsApp Inquiry")}</span>
              </a>
            ) : (
              <Link
                href={secondaryHref}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <span>{localizeField(active.secondaryCtaLabel, locale)}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Controls */}
        {count > 1 && (
          <div className="relative z-10 mt-10 flex items-center justify-between gap-4 lg:absolute lg:bottom-6 lg:left-4 lg:right-4 lg:mt-0">
            <div className="flex items-center gap-2" role="tablist" aria-label="Slide pagination">
              {banners.map((b, i) => (
                <button
                  key={b._id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === index ? "w-8 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Resume slider" : "Pause slider"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev - 1 + count) % count)}
                aria-label="Previous slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % count)}
                aria-label="Next slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
