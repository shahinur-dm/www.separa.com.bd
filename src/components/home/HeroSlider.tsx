"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { buildWhatsAppUrl, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";
import {
  ServiceSearchPanel,
  type SearchActionSlot,
  type SearchCatalogData,
  type ServiceTabKey,
} from "@/components/search/ServiceSearchPanel";
import { HeroServiceGrid, type HeroServiceItemDTO } from "@/components/home/HeroServiceGrid";

export interface BannerDTO {
  _id: string;
  serviceKey?: ServiceTabKey;
  badgeText?: LocalizedText;
  heading: LocalizedText;
  description?: LocalizedText;
  desktopImage: string;
  mobileImage?: string;
  focalPosition?: string;
  overlayColor?: string;
  overlayOpacity?: number;
  primaryCtaLabel?: LocalizedText;
  primaryCtaUrl?: string;
  secondaryCtaLabel?: LocalizedText;
  secondaryCtaUrl?: string;
  whatsappMessage?: LocalizedText;
}

interface HeroSliderProps {
  banners: BannerDTO[];
  heroServices?: HeroServiceItemDTO[];
  locale: AppLocale;
  whatsappNumber: string;
  catalog: SearchCatalogData;
}

const VALID_SERVICES: ServiceTabKey[] = [
  "hajj",
  "umrah",
  "visa",
  "air-tickets",
  "tours",
  "medical",
];

function inferServiceFromBanner(banner?: BannerDTO): ServiceTabKey {
  if (banner?.serviceKey && VALID_SERVICES.includes(banner.serviceKey)) {
    return banner.serviceKey;
  }
  const url = `${banner?.primaryCtaUrl || ""} ${banner?.secondaryCtaUrl || ""}`.toLowerCase();
  if (url.includes("umrah")) return "umrah";
  if (url.includes("air-ticket")) return "air-tickets";
  if (url.includes("visa")) return "visa";
  if (url.includes("tour")) return "tours";
  if (url.includes("medical")) return "medical";
  return "hajj";
}

function mapObjectPosition(focal?: string): string {
  switch (focal) {
    case "top":
      return "object-top";
    case "bottom":
      return "object-bottom";
    case "left":
      return "object-left";
    case "right":
      return "object-right";
    default:
      return "object-center";
  }
}

export function HeroSlider({
  banners,
  heroServices,
  locale,
  whatsappNumber,
  catalog,
}: HeroSliderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [userLockedService, setUserLockedService] = useState<ServiceTabKey | null>(null);
  const touchStartX = useRef<number | null>(null);

  const count = banners.length;

  useEffect(() => {
    if (paused || userLockedService !== null || count <= 1 || prefersReducedMotion) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, userLockedService, count, prefersReducedMotion]);

  if (count === 0) return null;
  const active = banners[index]!;

  const activeService: ServiceTabKey = userLockedService ?? inferServiceFromBanner(active);

  const isPrimaryWhatsapp = active.primaryCtaUrl === "whatsapp";
  const primarySlot: SearchActionSlot | undefined = active.primaryCtaLabel
    ? {
        label: localizeField(active.primaryCtaLabel, locale, "Explore Packages"),
        href: isPrimaryWhatsapp
          ? buildWhatsAppUrl(
              whatsappNumber,
              localizeField(active.whatsappMessage, locale, localizeField(active.heading, locale))
            )
          : active.primaryCtaUrl || "/hajj",
        isWhatsapp: isPrimaryWhatsapp,
        isExternal: Boolean(active.primaryCtaUrl?.startsWith("http")),
      }
    : {
        label: locale === "bn" ? "প্যাকেজ দেখুন" : "Explore Packages",
        href: `/${activeService === "medical" ? "medical-support" : activeService}`,
      };

  const isSecondaryWhatsapp = active.secondaryCtaUrl === "whatsapp" || !active.secondaryCtaUrl;
  const rightSlot: SearchActionSlot = {
    label: localizeField(
      active.secondaryCtaLabel,
      locale,
      locale === "bn" ? "হোয়াটসঅ্যাপে জিজ্ঞাসা করুন" : "WhatsApp Inquiry"
    ),
    href: isSecondaryWhatsapp
      ? buildWhatsAppUrl(
          whatsappNumber,
          localizeField(active.whatsappMessage, locale, localizeField(active.heading, locale))
        )
      : active.secondaryCtaUrl || "/visa/verification",
    isWhatsapp: isSecondaryWhatsapp,
    isExternal: Boolean(active.secondaryCtaUrl?.startsWith("http")),
  };

  const focalClass = mapObjectPosition(active.focalPosition);
  const overlayColor = active.overlayColor || "#062B5B";
  const overlayOpacity =
    typeof active.overlayOpacity === "number" ? active.overlayOpacity : 0.54;

  const handlePrev = () => setIndex((prev) => (prev - 1 + count) % count);
  const handleNext = () => setIndex((prev) => (prev + 1) % count);

  return (
    <section
      aria-label={locale === "bn" ? "প্রধান সেবা ব্যানার ও অনুসন্ধান" : "Featured Services Hero"}
      className="relative bg-white pb-6 sm:pb-10"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") handlePrev();
        if (e.key === "ArrowRight") handleNext();
      }}
      onTouchStart={(e) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest("a,button,form,input,select,textarea,[data-testid='hero-service-grid']")) {
          touchStartX.current = null;
          return;
        }
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 48) {
          if (delta > 0) handlePrev();
          else handleNext();
        }
      }}
    >
      {/* Full-width edge-to-edge background banner */}
      <div className="relative overflow-hidden bg-[#062B5B] text-white">
        <div className="relative min-h-[450px] sm:min-h-[490px] lg:min-h-[530px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active._id}
              initial={prefersReducedMotion ? false : { opacity: 0.35, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0.25 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={active.desktopImage}
                alt={localizeField(active.heading, locale)}
                fill
                priority={index === 0}
                sizes="100vw"
                className={`${
                  active.mobileImage && active.mobileImage !== active.desktopImage
                    ? "hidden md:block"
                    : "block"
                } object-cover ${focalClass}`}
              />
              {active.mobileImage && active.mobileImage !== active.desktopImage && (
                <Image
                  src={active.mobileImage}
                  alt={localizeField(active.heading, locale)}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className={`block md:hidden object-cover ${focalClass}`}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Configurable tint + legibility gradient */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: overlayColor, opacity: overlayOpacity }}
          />
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#062B5B]/40 via-transparent to-[#062B5B]/80" />

          {/* Upper 6-Service Direct Navigation Grid (independent from carousel state) + Hero Copy */}
          <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-3 pb-24 pt-4 text-center sm:px-4 sm:pb-32 sm:pt-7 lg:pb-36 lg:pt-8">
            <div className="mb-5 w-full sm:mb-6">
              <HeroServiceGrid locale={locale} services={heroServices} />
            </div>

            {active.badgeText && (
              <motion.span
                key={`badge-${active._id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-50 backdrop-blur-xs"
              >
                {localizeField(active.badgeText, locale)}
              </motion.span>
            )}

            <motion.h1
              key={`h1-${active._id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.04 }}
              className="mt-2.5 max-w-4xl text-balance text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-[42px]"
            >
              {localizeField(active.heading, locale)}
            </motion.h1>

            {active.description && (
              <motion.p
                key={`desc-${active._id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="mt-2.5 max-w-2xl text-sm leading-relaxed text-blue-50/95 sm:text-base lg:text-lg"
              >
                {localizeField(active.description, locale)}
              </motion.p>
            )}

            {/* Slider Controls neatly positioned without obstructing center text or search overlap */}
            {count > 1 && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <div
                  className="flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 backdrop-blur-xs"
                  role="tablist"
                  aria-label="Slide pagination"
                >
                  {banners.map((b, i) => (
                    <button
                      key={b._id}
                      type="button"
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Slide ${i + 1}: ${localizeField(b.heading, locale)}`}
                      onClick={() => setIndex(i)}
                      className={`h-2 rounded-full transition-all ${
                        i === index ? "w-7 bg-white" : "w-2 bg-white/45 hover:bg-white/80"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Resume slider" : "Pause slider"}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-xs transition-colors hover:bg-white/25"
                  >
                    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous slide"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-xs transition-colors hover:bg-white/25"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next slide"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-xs transition-colors hover:bg-white/25"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Overlapping Dynamic Service Search Panel (tabs not duplicated below top hero grid) */}
      <div className="relative z-20 mx-auto -mt-16 max-w-6xl px-4 sm:-mt-24 lg:-mt-24">
        <ServiceSearchPanel
          locale={locale}
          activeService={activeService}
          catalog={catalog}
          leftAction={primarySlot}
          rightAction={rightSlot}
          hideTabs={true}
          searchButtonLabel={locale === "bn" ? "অনুসন্ধান করুন" : "Search"}
          onUserInteract={() => {
            if (userLockedService === null) {
              setUserLockedService(activeService);
            }
            setPaused(true);
          }}
        />
      </div>
    </section>
  );
}
