"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  BadgeCheck,
  BookOpenCheck,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  Fingerprint,
  HeartPulse,
  Images,
  LifeBuoy,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  X,
} from "lucide-react";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { buildWhatsAppUrl, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";
import { DEFAULT_FOOTER_QUICK_LINKS } from "@/lib/portal-defaults";

export interface FooterQuickLinkDTO {
  _id?: string;
  label: LocalizedText;
  href: string;
  iconName?: string;
  linkType?: "internal" | "external" | "unavailable";
  openInNewTab?: boolean;
  lastVerifiedDate?: string | null;
  sourceReference?: string;
  availabilityNote?: LocalizedText;
}

const QUICK_LINK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Images,
  ShieldCheck,
  HeartPulse,
  FileCheck2,
  Stethoscope,
  BadgeCheck,
  Smartphone,
  Fingerprint,
  Award,
  BookOpenCheck,
  ClipboardList,
  LifeBuoy,
  ExternalLink,
};

export function FooterQuickLinks({
  locale,
  links,
  whatsappNumber,
}: {
  locale: AppLocale;
  links?: FooterQuickLinkDTO[];
  whatsappNumber: string;
}) {
  const [unavailableModal, setUnavailableModal] = useState<FooterQuickLinkDTO | null>(null);

  const items: FooterQuickLinkDTO[] =
    links && links.length > 0
      ? links
      : DEFAULT_FOOTER_QUICK_LINKS.map((l, idx) => ({
          _id: `default-${idx}`,
          label: l.label,
          href: l.href,
          iconName: l.iconName,
          linkType: l.linkType,
          openInNewTab: l.openInNewTab,
          lastVerifiedDate: l.lastVerifiedDate.toISOString(),
          sourceReference: l.sourceReference,
        }));

  const resolveHref = (item: FooterQuickLinkDTO) => {
    if (item.linkType === "external" || item.href.startsWith("http")) {
      return item.href;
    }
    if (item.href === "/") return `/${locale}`;
    return `/${locale}${item.href.startsWith("/") ? item.href : `/${item.href}`}`;
  };

  return (
    <section
      aria-label={
        locale === "bn" ? "গুরুত্বপূর্ণ লিংক ও যাচাই সেবা" : "Quick Links & Verification Services"
      }
      data-testid="footer-quick-links"
      className="border-t border-[#E2E8F0] bg-[#EFF6FF]/75 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
              {locale === "bn" ? "অফিশিয়াল পোর্টাল ও ডিরেক্টরি" : "Official Portals & Resources"}
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-[#062B5B] sm:text-2xl">
              {locale === "bn"
                ? "গুরুত্বপূর্ণ লিংক ও যাচাই সেবা"
                : "Quick Links & Verification Services"}
            </h2>
          </div>
          <Link
            href={`/${locale}/visa/verification`}
            className="text-xs font-bold text-[#0057D9] hover:underline"
          >
            {locale === "bn"
              ? "দেশভিত্তিক ভিসা যাচাই কেন্দ্র দেখুন →"
              : "Open Country-Wise Verification Hub →"}
          </Link>
        </div>

        <ScrollReveal>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
            {items.map((item, idx) => {
              const Icon = QUICK_LINK_ICONS[item.iconName || "ShieldCheck"] || ShieldCheck;
              const isExternal = item.linkType === "external" || item.href.startsWith("http");
              const isUnavailable = item.linkType === "unavailable" || !item.href;
              const label = localizeField(item.label, locale);
              const targetHref = resolveHref(item);

              const cardClasses =
                "group relative flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#BFDBFE]/80 bg-white p-2.5 text-center shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0057D9] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057D9] sm:min-h-[104px] sm:p-3.5";

              const content = (
                <>
                  {isExternal && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-2 text-[#64748B] transition-colors group-hover:text-[#0057D9]"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </span>
                  )}
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0057D9] transition-colors group-hover:bg-[#0057D9] group-hover:text-white sm:h-10 sm:w-10">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="line-clamp-2 text-[11.5px] font-bold leading-snug text-[#062B5B] group-hover:text-[#0057D9] sm:text-xs">
                    {label}
                  </span>
                </>
              );

              if (isUnavailable) {
                return (
                  <button
                    key={item._id || idx}
                    type="button"
                    onClick={() => setUnavailableModal(item)}
                    className={cardClasses}
                  >
                    {content}
                  </button>
                );
              }

              if (isExternal || item.openInNewTab) {
                return (
                  <a
                    key={item._id || idx}
                    href={targetHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={item.sourceReference || label}
                    className={cardClasses}
                  >
                    {content}
                  </a>
                );
              }

              return (
                <Link key={item._id || idx} href={targetHref} className={cardClasses}>
                  {content}
                </Link>
              );
            })}
          </div>
        </ScrollReveal>
      </div>

      {unavailableModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#062B5B]/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-extrabold text-[#062B5B]">
                {localizeField(unavailableModal.label, locale)}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setUnavailableModal(null)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#EFF6FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-[#64748B]">
              {localizeField(unavailableModal.availabilityNote, locale) ||
                (locale === "bn"
                  ? "এই অফিশিয়াল পোর্টাল লিংকটি বর্তমানে আপডেট বা রক্ষণাবেক্ষণের অধীনে রয়েছে। সরাসরি সহায়তার জন্য আমাদের হেল্প ডেস্ক বা হোয়াটসঅ্যাপে যোগাযোগ করুন।"
                  : "This external portal link is currently pending official verification or temporarily unavailable. Contact our desk on WhatsApp for verified guidance.")}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={buildWhatsAppUrl(
                  whatsappNumber,
                  `Assalamu Alaikum, I need official verification support for: ${localizeField(unavailableModal.label, locale)}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2 text-xs font-bold text-white hover:bg-[#166534]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{locale === "bn" ? "হোয়াটসঅ্যাপ সহায়তা" : "WhatsApp Assistance"}</span>
              </a>
              <Link
                href={`/${locale}/visa/verification`}
                onClick={() => setUnavailableModal(null)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
              >
                <span>{locale === "bn" ? "ভিসা যাচাই কেন্দ্র" : "Verification Hub"}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
