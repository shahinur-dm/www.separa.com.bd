"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  MessageCircle,
  Mail,
  Navigation as NavIcon,
  PlayCircle,
  Share2,
  Facebook,
  Youtube,
  Check,
  Map,
} from "lucide-react";
import { BrandLogos } from "@/components/shared/BrandLogos";
import { buildWhatsAppUrl, type AppLocale } from "@/lib/utils";

interface SiteFooterProps {
  locale: AppLocale;
  logoUrl: string;
  shukranLogoUrl?: string;
  shukranLogoAlt?: string;
  separaLogoUrl?: string;
  separaLogoAlt?: string;
  companyName: string;
  address: string;
  hotline: string;
  whatsappNumber: string;
  email: string;
  mapEmbedUrl: string;
  mapDirectionsUrl: string;
  routeVideoUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  disclaimer: string;
  copyright: string;
}

export function SiteFooter({
  locale,
  logoUrl,
  shukranLogoUrl,
  shukranLogoAlt,
  separaLogoUrl,
  separaLogoAlt,
  companyName,
  address,
  hotline,
  whatsappNumber,
  email,
  mapEmbedUrl,
  mapDirectionsUrl,
  routeVideoUrl,
  facebookUrl,
  youtubeUrl,
  disclaimer,
  copyright,
}: SiteFooterProps) {
  const [loadMap, setLoadMap] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.origin + `/${locale}` : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: companyName, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Cancelled
    }
  };

  return (
    <footer className="border-t border-[#E2E8F0] bg-[#062B5B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* COLUMN 1 — OFFICE & CONTACT */}
          <div className="space-y-4">
            <div className="inline-flex rounded-2xl bg-white px-4 py-3 shadow-sm" data-testid="footer-brand-logos">
              <BrandLogos
                variant="footer"
                shukranLogoUrl={shukranLogoUrl || "/images/brand/shukran-logo.png"}
                shukranLogoAlt={shukranLogoAlt || "Shukran Air International"}
                separaLogoUrl={separaLogoUrl || "/images/brand/separa-logo.png"}
                separaLogoAlt={separaLogoAlt || "SEPARA Overseas (RL-2445)"}
              />
              <span className="sr-only">{logoUrl ? companyName : ""}</span>
            </div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200">
              {locale === "bn" ? "অফিস ও যোগাযোগ" : "Office & Contact"}
            </h3>
            <ul className="space-y-3 text-sm text-blue-100">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blue-300" />
                <a href={`tel:${hotline.replace(/[^\d+]/g, "")}`} className="hover:text-white">
                  {hotline}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                <a
                  href={buildWhatsAppUrl(whatsappNumber, "Assalamu Alaikum, I need travel/recruitment assistance.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp: {hotline}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-300" />
                <a href={`mailto:${email}`} className="hover:text-white">
                  {email}
                </a>
              </li>
            </ul>
          </div>

          {/* COLUMN 2 — LOCATION & DIRECTION */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200">
              {locale === "bn" ? "অবস্থান ও দিকনির্দেশনা" : "Location & Direction"}
            </h3>

            {/* Deferred Google Maps Load for Performance */}
            <div className="overflow-hidden rounded-2xl border border-blue-400/25 bg-[#041E42]">
              {loadMap && mapEmbedUrl ? (
                <iframe
                  title="Office Location Map"
                  src={mapEmbedUrl}
                  loading="lazy"
                  className="h-44 w-full border-0"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex h-44 flex-col items-center justify-center gap-3 p-4 text-center">
                  <Map className="h-8 w-8 text-blue-300" />
                  <p className="text-xs text-blue-100">
                    {locale === "bn"
                      ? "পুরানা পল্টন অফিসের লোকেশন ম্যাপ দেখুন"
                      : "55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLoadMap(true)}
                    className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0057D9]"
                  >
                    {locale === "bn" ? "ইন্টারঅ্যাক্টিভ ম্যাপ লোড করুন" : "Load Interactive Map"}
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={mapDirectionsUrl || "https://maps.google.com/?q=Noakhali+Tower+Purana+Paltan+Dhaka"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <NavIcon className="h-3.5 w-3.5" />
                <span>{locale === "bn" ? "দিকনির্দেশনা পান" : "Get Directions"}</span>
              </a>
              <Link
                href={`/${locale}/company/videos`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                <span>{locale === "bn" ? "অফিসে আসার ভিডিও" : "Watch Office Route Video"}</span>
              </Link>
              {routeVideoUrl && (
                <span className="sr-only">{routeVideoUrl}</span>
              )}
            </div>
          </div>

          {/* COLUMN 3 — SOCIAL & QUICK CONNECT */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200">
              {locale === "bn" ? "সোশ্যাল ও দ্রুত সংযোগ" : "Social & Quick Connect"}
            </h3>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={facebookUrl || "https://facebook.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1877F2]/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1877F2]"
              >
                <Facebook className="h-4 w-4" />
                <span>Facebook</span>
              </a>
              <a
                href={youtubeUrl || "https://youtube.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-600"
              >
                <Youtube className="h-4 w-4" />
                <span>YouTube</span>
              </a>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Share2 className="h-4 w-4" />}
                <span>
                  {copied
                    ? locale === "bn"
                      ? "লিংক কপি হয়েছে"
                      : "Copied!"
                    : locale === "bn"
                      ? "দ্রুত শেয়ার"
                      : "Quick Share"}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 text-sm text-blue-100">
              <Link href={`/${locale}`} className="hover:text-white">
                {locale === "bn" ? "হোম" : "Home"}
              </Link>
              <Link href={`/${locale}/company`} className="hover:text-white">
                {locale === "bn" ? "আমাদের সম্পর্কে" : "About Us"}
              </Link>
              <Link href={`/${locale}/contact`} className="hover:text-white">
                {locale === "bn" ? "যোগাযোগ" : "Contact"}
              </Link>
              <Link href={`/${locale}/company/gallery`} className="hover:text-white">
                {locale === "bn" ? "গ্যালারি" : "Gallery"}
              </Link>
              <Link href={`/${locale}/hajj`} className="hover:text-white">
                {locale === "bn" ? "হজ ২০২৮" : "Hajj 2028"}
              </Link>
              <Link href={`/${locale}/umrah`} className="hover:text-white">
                {locale === "bn" ? "ওমরাহ প্যাকেজ" : "Umrah Packages"}
              </Link>
              <Link href={`/${locale}/visa`} className="hover:text-white">
                {locale === "bn" ? "ভিসা ও চাকরি" : "Visa & Jobs"}
              </Link>
              <Link href={`/${locale}/medical-support`} className="hover:text-white">
                {locale === "bn" ? "মেডিকেল সাপোর্ট" : "Medical Support"}
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Policy Row */}
        <div className="mt-10 border-t border-blue-400/20 pt-6 text-xs text-blue-200">
          <p className="mb-3 leading-relaxed text-blue-200/90">{disclaimer}</p>
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p>{copyright}</p>
            <div className="flex flex-wrap gap-4">
              <Link href={`/${locale}/policies#privacy`} className="hover:text-white">
                {locale === "bn" ? "গোপনীয়তা নীতি" : "Privacy Policy"}
              </Link>
              <Link href={`/${locale}/policies#terms`} className="hover:text-white">
                {locale === "bn" ? "শর্তাবলী" : "Terms & Conditions"}
              </Link>
              <Link href={`/${locale}/policies#refund`} className="hover:text-white">
                {locale === "bn" ? "বুকিং ও রিফান্ড তথ্য" : "Booking & Refund Info"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
