"use client";

import Link from "next/link";
import { localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";
import { DEFAULT_HERO_SERVICES } from "@/lib/portal-defaults";
import type { ServiceTabKey } from "@/components/search/ServiceSearchPanel";

export interface HeroServiceItemDTO {
  _id?: string;
  slug: string;
  serviceKey?: string;
  title: LocalizedText;
  description?: LocalizedText;
  iconName?: string;
  href: string;
  displayOrder?: number;
}

export function ServiceCustomSvg({
  iconName,
  className = "h-10 w-10",
}: {
  iconName?: string;
  className?: string;
}) {
  switch (iconName) {
    case "Kaaba":
    case "Landmark":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="10" width="36" height="32" rx="4" fill="#EFF6FF" />
          <path d="M12 17L24 12L36 17V34L24 39L12 34V17Z" fill="#062B5B" />
          <path d="M24 12L36 17V34L24 39V12Z" fill="#0057D9" />
          <path d="M12 20L24 24.5L36 20V23.2L24 27.7L12 23.2V20Z" fill="#FBBF24" />
          <rect x="16" y="27" width="4" height="6" rx="0.8" fill="#DBEAFE" />
        </svg>
      );
    case "Mosque":
    case "MoonStar":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="10" width="36" height="32" rx="4" fill="#EFF6FF" />
          <path d="M24 11C18.5 14.5 15.5 19.5 15.5 25H32.5C32.5 19.5 29.5 14.5 24 11Z" fill="#0057D9" />
          <rect x="12" y="25" width="24" height="13" rx="2" fill="#062B5B" />
          <path d="M21 38V31C21 29.343 22.343 28 24 28C25.657 28 27 29.343 27 31V38H21Z" fill="#DBEAFE" />
          <rect x="9" y="19" width="3" height="19" rx="1" fill="#2563EB" />
          <rect x="36" y="19" width="3" height="19" rx="1" fill="#2563EB" />
          <path d="M35.5 10.5C34.2 10.5 33.1 11.4 32.8 12.6C33.4 12.3 34.1 12.3 34.7 12.7C35.3 13.1 35.6 13.8 35.4 14.5C36.6 14.2 37.5 13.1 37.5 11.8C37.5 10.9 36.6 10.5 35.5 10.5Z" fill="#0057D9" />
        </svg>
      );
    case "PassportBriefcase":
    case "Briefcase":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="11" y="9" width="20" height="27" rx="3" fill="#062B5B" />
          <circle cx="21" cy="19" r="5" stroke="#93C5FD" strokeWidth="1.8" />
          <path d="M16.5 19H25.5M21 14V24" stroke="#93C5FD" strokeWidth="1.4" />
          <rect x="16" y="28" width="10" height="2.2" rx="1" fill="#DBEAFE" />
          <rect x="22" y="22" width="18" height="16" rx="3" fill="#0057D9" />
          <path d="M27.5 22V19.8C27.5 18.8 28.3 18 29.3 18H32.7C33.7 18 34.5 18.8 34.5 19.8V22" stroke="#062B5B" strokeWidth="2" />
          <path d="M22 28.5H40" stroke="#DBEAFE" strokeWidth="1.8" />
        </svg>
      );
    case "FlightTicket":
    case "PlaneTakeoff":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="13" width="34" height="22" rx="4" fill="#DBEAFE" stroke="#0057D9" strokeWidth="1.8" />
          <path d="M15 13V35" stroke="#0057D9" strokeWidth="1.6" strokeDasharray="3 3" />
          <path
            d="M35.5 20.5L28 22.8L22.5 16L20.2 16.7L23.5 24.2L19 25.5L17.2 23.2L15.6 23.7L17.5 28L20.5 29.2L35.8 24.5C37.2 24 38 22.7 37.6 21.6C37.3 20.6 36.4 20.2 35.5 20.5Z"
            fill="#062B5B"
          />
          <rect x="9.5" y="18" width="3" height="12" rx="1" fill="#0057D9" />
        </svg>
      );
    case "GlobeTour":
    case "Compass":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="22" cy="25" r="14" fill="#DBEAFE" stroke="#0057D9" strokeWidth="2" />
          <ellipse cx="22" cy="25" rx="6.5" ry="14" stroke="#0057D9" strokeWidth="1.7" />
          <path d="M8.5 25H35.5M10.5 18.5H33.5M10.5 31.5H33.5" stroke="#0057D9" strokeWidth="1.5" />
          <path d="M34 9C30.1 9 27 12.1 27 16C27 21.2 34 28 34 28C34 28 41 21.2 41 16C41 12.1 37.9 9 34 9Z" fill="#062B5B" />
          <circle cx="34" cy="16" r="2.6" fill="#FFFFFF" />
        </svg>
      );
    case "MedicalCare":
    case "HeartPulse":
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 8L38 13.5V23.5C38 32.2 31.9 39.1 24 41.5C16.1 39.1 10 32.2 10 23.5V13.5L24 8Z"
            fill="#0057D9"
          />
          <path
            d="M24 10.5L35.5 15V23.5C35.5 30.7 30.6 36.5 24 38.8V10.5Z"
            fill="#062B5B"
            opacity="0.35"
          />
          <rect x="21" y="16" width="6" height="16" rx="1.4" fill="#FFFFFF" />
          <rect x="16" y="21" width="16" height="6" rx="1.4" fill="#FFFFFF" />
        </svg>
      );
  }
}

export function HeroServiceGrid({
  locale,
  services,
  activeServiceKey,
}: {
  locale: AppLocale;
  services?: HeroServiceItemDTO[];
  activeServiceKey?: ServiceTabKey;
}) {
  const items: HeroServiceItemDTO[] =
    services && services.length > 0 ? services : DEFAULT_HERO_SERVICES;

  return (
    <nav
      aria-label={locale === "bn" ? "প্রধান সেবাসমূহ" : "Primary Services Navigation"}
      data-testid="hero-service-grid"
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      className="mx-auto w-full max-w-5xl"
    >
      <div className="grid grid-cols-3 gap-2 min-[375px]:gap-2.5 sm:gap-3 lg:grid-cols-6 lg:gap-3.5">
        {items.map((item) => {
          const cleanRoute = item.href.startsWith("/") ? item.href : `/${item.href}`;
          const href = `/${locale}${cleanRoute}`;
          const label = localizeField(item.title, locale);
          const isActive = Boolean(activeServiceKey && item.serviceKey === activeServiceKey);

          return (
            <Link
              key={item.slug}
              href={href}
              scroll={true}
              prefetch={true}
              data-testid={`hero-service-card-${item.serviceKey || item.slug}`}
              aria-current={isActive ? "page" : undefined}
              className={`group flex min-h-[88px] min-[375px]:min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border bg-white px-2 py-3 text-center shadow-[0_10px_28px_-8px_rgba(6,43,91,0.35)] transition-all duration-200 hover:-translate-y-1 hover:border-[#2563EB] hover:shadow-[0_16px_32px_-8px_rgba(0,87,217,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[108px] sm:px-3 sm:py-3.5 ${
                isActive
                  ? "border-[#0057D9] ring-2 ring-[#2563EB]/30"
                  : "border-white/80"
              }`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] p-1 transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#DBEAFE] sm:h-12 sm:w-12 lg:h-14 lg:w-14">
                <ServiceCustomSvg
                  iconName={item.iconName}
                  className="h-9 w-9 sm:h-10 sm:w-10 lg:h-12 lg:w-12"
                />
              </span>
              <span className="text-[12px] min-[360px]:text-[13px] font-extrabold leading-tight text-[#062B5B] group-hover:text-[#0057D9] sm:text-sm lg:text-[15px]">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
