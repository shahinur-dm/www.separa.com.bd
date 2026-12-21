"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Phone,
  MessageCircle,
  Menu,
  X,
  ChevronDown,
  MapPin,
  Globe,
} from "lucide-react";
import { BrandLogos } from "@/components/shared/BrandLogos";
import { buildWhatsAppUrl, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

export interface NavItemDTO {
  _id: string;
  label: LocalizedText;
  href: string;
  location: string;
  children: Array<{
    label: LocalizedText;
    href: string;
  }>;
}

interface SiteHeaderProps {
  locale: AppLocale;
  logoUrl: string;
  shukranLogoUrl?: string;
  shukranLogoAlt?: string;
  separaLogoUrl?: string;
  separaLogoAlt?: string;
  hotline: string;
  whatsappNumber: string;
  whatsappLabel?: string;
  address: string;
  whatsappDefaultMsg: string;
  navItems: NavItemDTO[];
}

export function SiteHeader({
  locale,
  logoUrl,
  shukranLogoUrl,
  shukranLogoAlt,
  separaLogoUrl,
  separaLogoAlt,
  hotline,
  whatsappNumber,
  whatsappLabel,
  address,
  whatsappDefaultMsg,
  navItems,
}: SiteHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileId, setOpenMobileId] = useState<string | null>(null);
  const [openDesktopId, setOpenDesktopId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMobileId(null);
    setOpenDesktopId(null);
  }, [pathname]);

  const targetLocale: AppLocale = locale === "en" ? "bn" : "en";
  const switchedPath = pathname.startsWith(`/${locale}`)
    ? `/${targetLocale}${pathname.slice(locale.length + 1) || ""}`
    : `/${targetLocale}`;

  const headerItems = navItems.filter((n) => n.location === "header");

  const isActive = (href: string) => {
    const localized = `/${locale}${href === "/" ? "" : href}`;
    if (href === "/") return pathname === `/${locale}` || pathname === `/${locale}/`;
    return pathname === localized || pathname.startsWith(`${localized}/`);
  };

  const toLocalizedHref = (href: string) => {
    if (href.startsWith("http")) return href;
    if (href === "/") return `/${locale}`;
    return `/${locale}${href.startsWith("/") ? href : `/${href}`}`;
  };

  const whatsappHref = buildWhatsAppUrl(whatsappNumber, whatsappDefaultMsg);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      {/* Top Utility Bar — single compact horizontal row on smartphones */}
      <div className="bg-[#062B5B] text-white">
        <div
          data-testid="top-contact-bar"
          className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-3 py-1.5 text-[11px] sm:gap-3 sm:px-4 sm:py-2 sm:text-xs"
        >
          <div className="flex min-w-0 items-center gap-x-4">
            <a
              href={`tel:${hotline.replace(/[^\d+]/g, "")}`}
              data-testid="header-phone-link"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-blue-50 hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-blue-300" />
              <span>{hotline}</span>
            </a>
            <span className="hidden items-center gap-1.5 text-blue-200 md:inline-flex">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-300" />
              <span className="line-clamp-1">{address}</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={whatsappLabel || (locale === "bn" ? "হোয়াটসঅ্যাপ" : "WhatsApp")}
              data-testid="header-whatsapp-link"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#15803D] px-2 py-1 font-semibold text-white transition-colors hover:bg-[#166534] sm:gap-1.5 sm:px-3"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden min-[360px]:inline">
                {whatsappLabel || (locale === "bn" ? "হোয়াটসঅ্যাপ" : "WhatsApp")}
              </span>
            </a>

            {/* Language Switcher EN / বাংলা */}
            <Link
              href={switchedPath}
              hrefLang={targetLocale}
              data-testid="language-switcher"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-blue-400/40 bg-white/10 px-2 py-1 font-semibold text-white transition-colors hover:bg-white/20 sm:gap-1.5 sm:px-3"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span>{locale === "en" ? "EN | বাংলা" : "বাংলা | EN"}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-1.5 px-3 py-2 sm:gap-2.5 sm:px-4 2xl:gap-4 2xl:px-6 sm:py-2.5">
        <Link
          href={`/${locale}`}
          data-testid="header-brand-logos"
          className="flex shrink-0 items-center focus-visible:outline-none"
        >
          <BrandLogos
            variant="header"
            shukranLogoUrl={shukranLogoUrl || "/images/brand/shukran-logo.png"}
            shukranLogoAlt={shukranLogoAlt || "Shukran Air International"}
            separaLogoUrl={separaLogoUrl || "/images/brand/separa-logo.png"}
            separaLogoAlt={separaLogoAlt || "SEPARA Overseas (RL-2445)"}
          />
          <span className="sr-only">{logoUrl ? "Shukran Air International & SEPARA Overseas" : ""}</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main Navigation" className="hidden items-center gap-0.5 xl:flex 2xl:gap-1">
          {headerItems.map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            const active = isActive(item.href);
            const open = openDesktopId === item._id;

            return (
              <div
                key={item._id}
                className="relative"
                onMouseEnter={() => hasChildren && setOpenDesktopId(item._id)}
                onMouseLeave={() => hasChildren && setOpenDesktopId(null)}
              >
                <div className="flex items-center">
                  <Link
                    href={toLocalizedHref(item.href)}
                    className={`inline-flex items-center gap-0.5 whitespace-nowrap rounded-lg px-1.5 2xl:px-2 py-2 text-[11px] font-bold tracking-tight transition-colors ${
                      active
                        ? "bg-[#EFF6FF] text-[#0057D9]"
                        : "text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
                    }`}
                  >
                    <span>{localizeField(item.label, locale)}</span>
                    {hasChildren && <ChevronDown className="h-3 w-3 shrink-0 opacity-70" />}
                  </Link>
                </div>

                {hasChildren && open && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full z-50 min-w-[240px] rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl shadow-[#062B5B]/10"
                  >
                    {item.children.map((child, idx) => (
                      <Link
                        key={idx}
                        href={toLocalizedHref(child.href)}
                        role="menuitem"
                        className="block rounded-lg px-3.5 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#EFF6FF] hover:text-[#0057D9]"
                      >
                        {localizeField(child.label, locale)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Tablet/Desktop Contact CTA + Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/${locale}/contact`}
            className="hidden whitespace-nowrap rounded-xl bg-[#0057D9] px-3 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#062B5B] sm:inline-flex 2xl:px-4"
          >
            {locale === "bn" ? "যোগাযোগ করুন" : "Contact Us"}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle mobile menu"
            data-testid="mobile-menu-toggle"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#EFF6FF] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Accordion Navigation */}
      {mobileOpen && (
        <div
          data-testid="mobile-nav-drawer"
          className="max-h-[78vh] overflow-y-auto border-t border-[#E2E8F0] bg-white px-4 py-3 xl:hidden"
        >
          <div className="space-y-1">
            {headerItems.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const isOpen = openMobileId === item._id;
              const active = isActive(item.href);

              return (
                <div key={item._id} className="rounded-xl border border-[#E2E8F0]/70 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <Link
                      href={toLocalizedHref(item.href)}
                      className={`flex-1 px-3.5 py-2.5 text-sm font-bold ${
                        active ? "text-[#0057D9]" : "text-[#0F172A]"
                      }`}
                    >
                      {localizeField(item.label, locale)}
                    </Link>
                    {hasChildren && (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-label={`Toggle ${localizeField(item.label, locale)} submenu`}
                        onClick={() =>
                          setOpenMobileId((prev) => (prev === item._id ? null : item._id))
                        }
                        className="mr-1.5 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasChildren && isOpen && (
                    <div className="space-y-1 border-t border-[#E2E8F0] bg-white px-3 py-2">
                      {item.children.map((child, idx) => (
                        <Link
                          key={idx}
                          href={toLocalizedHref(child.href)}
                          className="block rounded-lg px-3 py-2 text-sm text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
                        >
                          {localizeField(child.label, locale)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-2">
              <Link
                href={`/${locale}/contact`}
                className="flex w-full items-center justify-center rounded-xl bg-[#0057D9] px-4 py-2.5 text-sm font-bold text-white"
              >
                {locale === "bn" ? "যোগাযোগ করুন" : "Contact Us"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
