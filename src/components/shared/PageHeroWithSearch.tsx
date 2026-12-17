"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";
import {
  ServiceSearchPanel,
  type SearchActionSlot,
  type SearchCatalogData,
  type ServiceTabKey,
} from "@/components/search/ServiceSearchPanel";

export interface PageConfigDTO {
  pageKey: string;
  routePath?: string;
  title?: LocalizedText;
  heading?: LocalizedText;
  subtitle?: LocalizedText;
  description?: LocalizedText;
  hero?: {
    desktopImage?: string;
    mobileImage?: string;
    focalPosition?: string;
    overlayColor?: string;
    overlayOpacity?: number;
    badgeText?: LocalizedText;
    heading?: LocalizedText;
    description?: LocalizedText;
    primaryCtaLabel?: LocalizedText;
    primaryCtaUrl?: string;
    secondaryCtaLabel?: LocalizedText;
    secondaryCtaUrl?: string;
  };
  searchConfig?: {
    enabled?: boolean;
    serviceKey?: ServiceTabKey;
    searchButtonLabel?: LocalizedText;
    supportedFilters?: string[];
  };
  sections?: Array<{
    sectionKey: string;
    heading?: LocalizedText;
    subtitle?: LocalizedText;
    bodyHtml?: LocalizedText;
    imageUrl?: string;
    imageAlt?: LocalizedText;
    ctaLabel?: LocalizedText;
    ctaUrl?: string;
    displayOrder?: number;
    isVisible?: boolean;
  }>;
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

export function PageHeroWithSearch({
  locale,
  pageConfig,
  activeService,
  catalog,
  initialSearchValues,
  whatsappNumber,
  showSearch = true,
  leftAction,
  rightAction,
  badgeOverride,
  headingOverride,
  descriptionOverride,
  extraHeaderSlot,
}: {
  locale: AppLocale;
  pageConfig?: PageConfigDTO | null;
  activeService: ServiceTabKey;
  catalog?: SearchCatalogData;
  initialSearchValues?: Record<string, string>;
  whatsappNumber: string;
  showSearch?: boolean;
  leftAction?: SearchActionSlot;
  rightAction?: SearchActionSlot;
  badgeOverride?: string;
  headingOverride?: string;
  descriptionOverride?: string;
  extraHeaderSlot?: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();
  const hero = pageConfig?.hero;
  const desktopImg = hero?.desktopImage || "/images/demo/hero-hajj.webp";
  const mobileImg = hero?.mobileImage || desktopImg;
  const focalClass = mapObjectPosition(hero?.focalPosition);
  const overlayColor = hero?.overlayColor || "#062B5B";
  const overlayOpacity = typeof hero?.overlayOpacity === "number" ? hero.overlayOpacity : 0.54;

  const badge = badgeOverride || localizeField(hero?.badgeText, locale);
  const heading =
    headingOverride ||
    localizeField(hero?.heading, locale, localizeField(pageConfig?.heading, locale));
  const description =
    descriptionOverride ||
    localizeField(hero?.description, locale, localizeField(pageConfig?.description, locale));

  const searchEnabled = showSearch && catalog && pageConfig?.searchConfig?.enabled !== false;

  const resolvedLeft: SearchActionSlot | undefined =
    leftAction ||
    (hero?.primaryCtaLabel && hero?.primaryCtaUrl
      ? {
          label: localizeField(hero.primaryCtaLabel, locale),
          href: hero.primaryCtaUrl === "whatsapp"
            ? buildWhatsAppUrl(whatsappNumber, heading)
            : hero.primaryCtaUrl,
          isWhatsapp: hero.primaryCtaUrl === "whatsapp",
          isExternal: hero.primaryCtaUrl.startsWith("http"),
        }
      : undefined);

  const resolvedRight: SearchActionSlot | undefined =
    rightAction ||
    (hero?.secondaryCtaLabel && hero?.secondaryCtaUrl
      ? {
          label: localizeField(hero.secondaryCtaLabel, locale),
          href:
            hero.secondaryCtaUrl === "whatsapp"
              ? buildWhatsAppUrl(whatsappNumber, heading)
              : hero.secondaryCtaUrl,
          isWhatsapp: hero.secondaryCtaUrl === "whatsapp",
          isExternal: hero.secondaryCtaUrl.startsWith("http"),
        }
      : undefined);

  return (
    <section className={`relative bg-white ${searchEnabled ? "pb-6 sm:pb-10" : "pb-0"}`}>
      <div className="relative overflow-hidden bg-[#062B5B] text-white">
        <div
          className={`relative ${
            searchEnabled ? "min-h-[340px] sm:min-h-[390px]" : "min-h-[250px] sm:min-h-[300px]"
          }`}
        >
          <Image
            src={desktopImg}
            alt={heading}
            fill
            priority
            sizes="100vw"
            className={`${
              mobileImg !== desktopImg ? "hidden md:block" : "block"
            } object-cover ${focalClass}`}
          />
          {mobileImg !== desktopImg && (
            <Image
              src={mobileImg}
              alt={heading}
              fill
              priority
              sizes="100vw"
              className={`block md:hidden object-cover ${focalClass}`}
            />
          )}

          <div
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: overlayColor, opacity: overlayOpacity }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#062B5B]/45 via-transparent to-[#062B5B]/80" />

          <div
            className={`relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 text-center ${
              searchEnabled
                ? "pb-24 pt-10 sm:pb-32 sm:pt-14"
                : "py-12 sm:py-16"
            }`}
          >
            {badge && (
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-50 backdrop-blur-xs"
              >
                {badge}
              </motion.span>
            )}

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.04 }}
              className="mt-3 max-w-4xl text-balance text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-[44px]"
            >
              {heading}
            </motion.h1>

            {description && (
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-50/95 sm:text-base lg:text-lg"
              >
                {description}
              </motion.p>
            )}

            {extraHeaderSlot && <div className="mt-5 flex flex-wrap justify-center gap-3">{extraHeaderSlot}</div>}

            {!searchEnabled && (resolvedLeft || resolvedRight) && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {resolvedLeft && (
                  <Link
                    href={
                      resolvedLeft.href.startsWith("http")
                        ? resolvedLeft.href
                        : `/${locale}${resolvedLeft.href.startsWith("/") ? resolvedLeft.href : `/${resolvedLeft.href}`}`
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0057D9] shadow-md hover:bg-[#EFF6FF]"
                  >
                    <span>{resolvedLeft.label}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {resolvedRight &&
                  (resolvedRight.isWhatsapp ? (
                    <a
                      href={resolvedRight.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#166534]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{resolvedRight.label}</span>
                    </a>
                  ) : (
                    <Link
                      href={
                        resolvedRight.href.startsWith("http")
                          ? resolvedRight.href
                          : `/${locale}${resolvedRight.href.startsWith("/") ? resolvedRight.href : `/${resolvedRight.href}`}`
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-xs hover:bg-white/25"
                    >
                      <span>{resolvedRight.label}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {searchEnabled && (
        <div className="relative z-20 mx-auto -mt-18 max-w-6xl px-4 sm:-mt-24">
          <ServiceSearchPanel
            locale={locale}
            activeService={activeService}
            catalog={catalog}
            initialValues={initialSearchValues}
            leftAction={resolvedLeft}
            rightAction={resolvedRight}
            searchButtonLabel={localizeField(pageConfig?.searchConfig?.searchButtonLabel, locale)}
          />
        </div>
      )}
    </section>
  );
}
