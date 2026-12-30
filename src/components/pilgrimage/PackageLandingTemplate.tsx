import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Bus,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Gift,
  GraduationCap,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { PackageActionButtons } from "@/components/shared/PackageActionButtons";
import {
  buildWhatsAppUrl,
  formatCurrency,
  formatDate,
  localizeField,
  type AppLocale,
  type LocalizedText,
} from "@/lib/utils";

export interface PackageLandingItem {
  _id: string;
  slug: string;
  title: LocalizedText;
  hajjYear?: string;
  category?: string;
  durationDays: number;
  departureDate?: string | null;
  returnDate?: string | null;
  expectedDateLabel?: LocalizedText;
  travelMonth?: LocalizedText;
  airline?: LocalizedText;
  flightType?: string;
  flightDetails?: LocalizedText;
  flightsUpText?: LocalizedText;
  flightsDownText?: LocalizedText;
  makkahHotel?: LocalizedText;
  madinahHotel?: LocalizedText;
  makkahDistanceMeters: number;
  madinahDistanceMeters: number;
  hotelDistanceMakkahText?: LocalizedText;
  hotelDistanceMadinahText?: LocalizedText;
  makkahDistanceText?: LocalizedText;
  madinahDistanceText?: LocalizedText;
  hotelRating?: number;
  roomSharing?: LocalizedText;
  mealPlan?: LocalizedText;
  bengaliMealInfo?: LocalizedText;
  breakfastIncluded?: boolean;
  lunchIncluded?: boolean;
  dinnerIncluded?: boolean;
  transportation?: LocalizedText;
  umrahTraining?: boolean;
  cityTourZiyarah?: boolean;
  daeeGuide?: boolean;
  giftPack?: boolean;
  airportTransfer?: boolean;
  visaSupport?: boolean;
  specialServicesSummary?: LocalizedText;
  highlights?: { en?: string[]; bn?: string[] };
  itinerarySummary?: LocalizedText;
  includedServices?: { en?: string[]; bn?: string[] };
  excludedServices?: { en?: string[]; bn?: string[] };
  price: number;
  standardPrice?: number | null;
  premiumPriceNote?: LocalizedText;
  standardPriceNote?: LocalizedText;
  currency: string;
  availabilityText?: LocalizedText;
  availableSeats?: number;
  availableCapacity?: number;
  terms?: LocalizedText;
  coverImage?: string;
  galleryImages?: string[];
  tierBadge?: LocalizedText;
  tierSubtitle?: LocalizedText;
  tierColor?: "blue" | "emerald" | "purple" | "amber";
  isDemo?: boolean;
}

export interface RelatedPackageSummary {
  _id: string;
  slug: string;
  title: LocalizedText;
  durationDays: number;
  price: number;
  standardPrice?: number | null;
  currency: string;
  coverImage?: string;
  tierBadge?: LocalizedText;
  tierColor?: string;
}

function getTierStyles(color?: string) {
  switch (color) {
    case "emerald":
      return {
        gradient: "from-[#062B5B] via-[#064E3B] to-[#047857]",
        pill: "bg-emerald-500/20 text-emerald-100 border-emerald-300/35",
        accentText: "text-emerald-700",
        accentBg: "bg-emerald-50 border-emerald-200",
      };
    case "purple":
      return {
        gradient: "from-[#062B5B] via-[#3B0764] to-[#6D28D9]",
        pill: "bg-violet-500/25 text-violet-100 border-violet-300/35",
        accentText: "text-violet-700",
        accentBg: "bg-violet-50 border-violet-200",
      };
    case "amber":
      return {
        gradient: "from-[#062B5B] via-[#1E3A8A] to-[#B45309]",
        pill: "bg-amber-400/20 text-amber-100 border-amber-300/40",
        accentText: "text-amber-700",
        accentBg: "bg-amber-50 border-amber-200",
      };
    default:
      return {
        gradient: "from-[#062B5B] via-[#0A3D82] to-[#0057D9]",
        pill: "bg-blue-400/20 text-blue-50 border-blue-300/35",
        accentText: "text-[#0057D9]",
        accentBg: "bg-[#EFF6FF] border-[#BFDBFE]",
      };
  }
}

export function PackageLandingTemplate({
  type,
  pkg,
  related,
  locale,
  whatsappNumber,
  hotline,
}: {
  type: "hajj" | "umrah";
  pkg: PackageLandingItem;
  related: RelatedPackageSummary[];
  locale: AppLocale;
  whatsappNumber: string;
  hotline: string;
}) {
  const isHajj = type === "hajj";
  const basePath = isHajj ? `/${locale}/hajj` : `/${locale}/umrah`;
  const title = localizeField(pkg.title, locale);
  const subtitle = localizeField(pkg.tierSubtitle, locale);
  const tierBadge = localizeField(pkg.tierBadge, locale);
  const tierStyle = getTierStyles(pkg.tierColor);

  const included =
    (locale === "bn" && pkg.includedServices?.bn?.length
      ? pkg.includedServices.bn
      : pkg.includedServices?.en) || [];
  const excluded =
    (locale === "bn" && pkg.excludedServices?.bn?.length
      ? pkg.excludedServices.bn
      : pkg.excludedServices?.en) || [];
  const highlights =
    (locale === "bn" && pkg.highlights?.bn?.length
      ? pkg.highlights.bn
      : pkg.highlights?.en) || [];

  const makkahDistance =
    localizeField(pkg.hotelDistanceMakkahText, locale) ||
    localizeField(pkg.makkahDistanceText, locale) ||
    `${pkg.makkahDistanceMeters}m`;
  const madinahDistance =
    localizeField(pkg.hotelDistanceMadinahText, locale) ||
    localizeField(pkg.madinahDistanceText, locale) ||
    `${pkg.madinahDistanceMeters}m`;

  const mealLabel = isHajj
    ? localizeField(pkg.mealPlan, locale)
    : localizeField(pkg.bengaliMealInfo, locale);

  const flightsUp =
    localizeField(pkg.flightsUpText, locale) || localizeField(pkg.airline, locale);
  const flightsDown =
    localizeField(pkg.flightsDownText, locale) || localizeField(pkg.airline, locale);
  const specialSummary = localizeField(pkg.specialServicesSummary, locale);
  const itineraryText = localizeField(pkg.itinerarySummary, locale);
  const expectedDate = localizeField(pkg.expectedDateLabel, locale) || localizeField(pkg.travelMonth, locale);

  const seatsCount = isHajj ? pkg.availableSeats ?? 40 : pkg.availableCapacity ?? 40;
  const fallbackImg = isHajj ? "/images/demo/hero-hajj.webp" : "/images/demo/hero-umrah.webp";
  const heroImg = pkg.coverImage || fallbackImg;
  const gallery = Array.from(new Set([heroImg, ...(pkg.galleryImages || []).filter(Boolean)]));

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    locale === "bn"
      ? `আসসালামু আলাইকুম, আমি "${title}" প্যাকেজটি (${formatCurrency(pkg.price, pkg.currency, "en")}) সম্পর্কে বুকিং ও বিস্তারিত জানতে চাই।`
      : `Assalamu Alaikum, I would like details and booking assistance for: ${title} (${formatCurrency(pkg.price, pkg.currency, "en")}).`
  );

  const journeyMilestones = isHajj
    ? [
        {
          step: "01",
          title: locale === "bn" ? "প্রাক-প্রস্তুতি ও মাসায়েল কর্মশালা" : "Pre-Hajj Training & Orientation",
          desc:
            locale === "bn"
              ? "অভিজ্ঞ মুয়াল্লিম ও শরিয়াহ আলেমদের মাধ্যমে হজের আহকাম, ইহরাম ও মিনা-আরাফাতের প্রস্তুতি।"
              : "Practical Manasik seminar covering Ihram, Tawaf, Sa'i, and Mina–Arafat guidance led by experienced Muallims.",
        },
        {
          step: "02",
          title: locale === "bn" ? "সরাসরি ফ্লাইট ও মদিনা/মক্কা চেক-ইন" : "Direct Flight & Hotel Check-In",
          desc:
            locale === "bn"
              ? "ঢাকা থেকে সরাসরি ফ্লাইট, এয়ারপোর্ট রিসিপশন ও এসি বাসে হোটেল ট্রান্সফার।"
              : "Direct Saudia/Biman departure from Dhaka, airport reception, and comfortable AC coach hotel check-in.",
        },
        {
          step: "03",
          title: locale === "bn" ? "মক্কা ও মদিনায় ইবাদত ও জিয়ারাহ" : "Haramain Worship & Guided Ziyarah",
          desc:
            locale === "bn"
              ? "প্রতিদিন বাংলা খাবার, ঐতিহাসিক জিয়ারাহ ট্যুর এবং সার্বক্ষণিক মেডিকেল ও গ্রাউন্ড সহায়তা।"
              : "Daily Bengali meals, guided historical Ziyarah in Makkah & Madinah, and 24/7 ground & medical support.",
        },
        {
          step: "04",
          title: locale === "bn" ? "মূল হজ ও নিরাপদ প্রত্যাবর্তন" : "Core Hajj Rituals & Safe Return",
          desc:
            locale === "bn"
              ? "মিনা, আরাফাত, মুজদালিফা ও জামারাতে দলবদ্ধ মুয়াল্লিম পরিচালনা এবং নিরাপদে দেশে ফেরা।"
              : "Coordinated Mina–Arafat–Muzdalifah transport and Muallim escort followed by return flights to Bangladesh.",
        },
      ]
    : [
        {
          step: "01",
          title: locale === "bn" ? "ভিসা প্রসেসিং ও ওমরাহ প্রশিক্ষণ" : "Umrah Visa & Pre-Departure Briefing",
          desc:
            locale === "bn"
              ? "দ্রুত ওমরাহ ভিসা প্রসেসিং, শুকরান গিফট প্যাক প্রদান এবং যাত্রাপূর্ব প্রশিক্ষণ।"
              : "Hassle-free Umrah visa & insurance support, Shukran Umrah Gift Pack, and practical Miqat/Ihram training.",
        },
        {
          step: "02",
          title: locale === "bn" ? "ফ্লাইট ও মক্কা-মদিনা হোটেল" : "Scheduled Flight & Sanctuary Hotels",
          desc:
            locale === "bn"
              ? "জেদ্দা/মদিনা বিমানবন্দর থেকে হোটেল ট্রান্সফার এবং নির্ধারিত মানের হোটেল অবস্থান।"
              : "Airport pickup and check-in at your chosen Makkah & Madinah hotel tier (walking distance or 24H shuttle).",
        },
        {
          step: "03",
          title: locale === "bn" ? "ওমরাহ পালন ও ঐতিহাসিক জিয়ারাহ" : "Guided Umrah & City Ziyarah",
          desc:
            locale === "bn"
              ? "দায়ী গাইডের তত্ত্বাবধানে তাওয়াফ-সাঈ এবং মক্কা ও মদিনার পবিত্র স্থান জিয়ারাহ।"
              : "Accompanied Umrah performance with knowledgeable Da'ee guide plus curated Ziyarah city tours.",
        },
      ];

  return (
    <div className="bg-white">
      {/* FULL-WIDTH COLORFUL HERO LANDING SECTION */}
      <section className={`relative overflow-hidden bg-gradient-to-br ${tierStyle.gradient} text-white`}>
        <Image
          src={heroImg}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#062B5B]/95 via-[#062B5B]/80 to-[#062B5B]/55" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:py-14 lg:py-16">
          {/* Breadcrumb + Back Link */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-blue-200">
              <Link href={`/${locale}`} className="hover:text-white">
                {locale === "bn" ? "হোম" : "Home"}
              </Link>
              <span>/</span>
              <Link href={basePath} className="hover:text-white">
                {isHajj ? (locale === "bn" ? "হজ প্যাকেজ" : "Hajj Packages") : locale === "bn" ? "ওমরাহ প্যাকেজ" : "Umrah Packages"}
              </Link>
              <span>/</span>
              <span className="line-clamp-1 text-white">{title}</span>
            </nav>

            <Link
              href={basePath}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isHajj ? (locale === "bn" ? "সব হজ প্যাকেজ" : "All Hajj Packages") : locale === "bn" ? "সব ওমরাহ প্যাকেজ" : "All Umrah Packages"}</span>
            </Link>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                {isHajj && (
                  <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold">
                    Hajj {pkg.hajjYear || "2028"}
                  </span>
                )}
                {tierBadge && (
                  <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${tierStyle.pill}`}>
                    <Sparkles className="h-3 w-3" />
                    {tierBadge}
                  </span>
                )}
                <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold">
                  {pkg.durationDays} {locale === "bn" ? "দিন" : "Days"}
                </span>
                {pkg.isDemo && (
                  <span className="inline-flex items-center rounded-full border border-amber-300/40 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-100">
                    {locale === "bn" ? "নমুনা প্যাকেজ" : "Sample Reference"}
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                {title}
              </h1>

              {subtitle && (
                <p className="max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base lg:text-lg">
                  {subtitle}
                </p>
              )}

              {/* Clear Hero Calls to Action */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#book-package"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-[#0057D9] shadow-lg transition-all hover:bg-[#EFF6FF]"
                >
                  <span>{locale === "bn" ? "এখনই বুকিং অনুরোধ করুন" : "Book This Package"}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#15803D] px-6 text-sm font-extrabold text-white shadow-lg transition-all hover:bg-[#166534]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{locale === "bn" ? "হোয়াটসঅ্যাপে বুক করুন" : "Book via WhatsApp"}</span>
                </a>

                <Link
                  href={isHajj ? `/${locale}/hajj/register` : `/${locale}/umrah/customize`}
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur-xs transition-all hover:bg-white/20"
                >
                  <span>
                    {isHajj
                      ? locale === "bn"
                        ? "হজ প্রাক-নিবন্ধন"
                        : "Pre-Register Online"
                      : locale === "bn"
                        ? "কাস্টমাইজ করুন"
                        : "Customize Plan"}
                  </span>
                </Link>
              </div>
            </div>

            {/* Hero Price Callout Card */}
            <div className="rounded-3xl border border-white/20 bg-white/12 p-6 backdrop-blur-md lg:col-span-4">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-200">
                {pkg.standardPrice
                  ? locale === "bn"
                    ? "প্রিমিয়াম প্যাকেজ মূল্য"
                    : "Premium Package Fare"
                  : locale === "bn"
                    ? "প্যাকেজ মূল্য শুরু"
                    : "Package Fee"}
              </div>
              <div className="mt-1 text-3xl font-extrabold text-white sm:text-4xl" data-testid={`${type}-detail-price`}>
                {formatCurrency(pkg.price, pkg.currency, locale)}
              </div>
              {pkg.premiumPriceNote && localizeField(pkg.premiumPriceNote, locale) && (
                <div className="mt-1 text-xs font-semibold text-emerald-200">
                  {localizeField(pkg.premiumPriceNote, locale)}
                </div>
              )}

              {pkg.standardPrice ? (
                <div className="mt-4 rounded-2xl border border-white/20 bg-[#062B5B]/60 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                    {locale === "bn" ? "স্ট্যান্ডার্ড অপশন" : "Standard Option"}
                  </div>
                  <div className="mt-0.5 text-xl font-extrabold text-white">
                    {formatCurrency(pkg.standardPrice, pkg.currency, locale)}
                  </div>
                  {pkg.standardPriceNote && localizeField(pkg.standardPriceNote, locale) && (
                    <div className="text-xs text-blue-100">
                      {localizeField(pkg.standardPriceNote, locale)}
                    </div>
                  )}
                </div>
              ) : null}

              <div className="mt-4 space-y-2 border-t border-white/15 pt-4 text-xs text-blue-100">
                {expectedDate && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="opacity-80">{locale === "bn" ? "সম্ভাব্য সময়:" : "Schedule:"}</span>
                    <span className="font-bold text-white">{expectedDate}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="opacity-80">{locale === "bn" ? "উপলব্ধ আসন:" : "Availability:"}</span>
                  <span className="font-bold text-emerald-200">
                    {seatsCount} {locale === "bn" ? "টি আসন" : "Seats"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT + STICKY ACTION SIDEBAR */}
      <div className="mx-auto max-w-7xl px-4 py-12">
        {/* Quick Key Metrics Bar */}
        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#0057D9]">
              <Clock className="h-4 w-4" />
              <span>{locale === "bn" ? "সময়কাল ও ফ্লাইট" : "Duration & Schedule"}</span>
            </div>
            <div className="mt-2 text-lg font-extrabold text-[#062B5B]">
              {pkg.durationDays} {locale === "bn" ? "দিন" : "Days"}
            </div>
            <div className="mt-0.5 text-xs text-[#64748B]">
              {pkg.departureDate
                ? `${formatDate(pkg.departureDate, locale)}${pkg.returnDate ? ` – ${formatDate(pkg.returnDate, locale)}` : ""}`
                : expectedDate || (locale === "bn" ? "নির্ধারিত সময়সূচি" : "Scheduled Departure")}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-700">
              <Building2 className="h-4 w-4" />
              <span>{locale === "bn" ? "মক্কা হোটেল" : "Hotel Makkah"}</span>
            </div>
            <div className="mt-2 line-clamp-1 text-base font-extrabold text-[#062B5B]">
              {localizeField(pkg.makkahHotel, locale)}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-emerald-700">{makkahDistance}</div>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-violet-700">
              <MapPin className="h-4 w-4" />
              <span>{locale === "bn" ? "মদিনা হোটেল" : "Hotel Madinah"}</span>
            </div>
            <div className="mt-2 line-clamp-1 text-base font-extrabold text-[#062B5B]">
              {localizeField(pkg.madinahHotel, locale)}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-violet-700">{madinahDistance}</div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-amber-700">
              <Utensils className="h-4 w-4" />
              <span>{locale === "bn" ? "খাবার ব্যবস্থা" : "Food & Catering"}</span>
            </div>
            <div className="mt-2 line-clamp-2 text-sm font-extrabold text-[#062B5B]">
              {mealLabel || (locale === "bn" ? "বাংলা খাবার অন্তর্ভুক্ত" : "Full Board / Set Meals")}
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* LEFT 2 COLUMNS */}
          <div className="space-y-8 lg:col-span-2">
            {/* Gallery Showcase */}
            {gallery.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="relative h-64 overflow-hidden rounded-2xl border border-[#E2E8F0] sm:col-span-2 sm:h-80">
                  <Image
                    src={gallery[0]!}
                    alt={title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                {gallery[1] ? (
                  <div className="relative hidden h-80 overflow-hidden rounded-2xl border border-[#E2E8F0] sm:block">
                    <Image
                      src={gallery[1]}
                      alt={`${title} preview`}
                      fill
                      sizes="33vw"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="hidden flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF] p-5 sm:flex">
                    <div>
                      <ShieldCheck className="h-7 w-7 text-[#0057D9]" />
                      <h2 className="mt-3 text-base font-extrabold text-[#062B5B]">
                        {locale === "bn" ? "শুকরান গ্যারান্টি" : "Complete Care Assurance"}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        {locale === "bn"
                          ? "সরাসরি পুরানা পল্টন অফিস থেকে স্বচ্ছ বুকিং, মানি রিসিট ও ভিসা সহায়তা।"
                          : "Transparent pricing, official office money receipts, and guided group coordination from Dhaka."}
                      </p>
                    </div>
                    <div className="text-xs font-bold text-[#0057D9]">
                      {pkg.hotelRating || 4}-Star Quality Standard
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Overview / Key Highlights */}
            {(itineraryText || highlights.length > 0) && (
              <div className="rounded-3xl border border-[#E2E8F0] bg-gradient-to-br from-[#F8FAFC] to-[#EFF6FF]/60 p-6 sm:p-8">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
                  {locale === "bn" ? "প্যাকেজ বিবরণ" : "Package Overview"}
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B]">
                  {locale === "bn" ? "এই প্যাকেজে যা পাচ্ছেন" : "Why Choose This Package"}
                </h2>
                {itineraryText && (
                  <p className="mt-3 text-sm leading-relaxed text-[#0F172A] sm:text-base">
                    {itineraryText}
                  </p>
                )}
                {highlights.length > 0 && (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {highlights.map((hl, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-sm font-semibold text-[#062B5B]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Detailed Specification Matrix (Flights Up/Down, Hotels, Transport, Services) */}
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-extrabold text-[#062B5B] sm:text-2xl">
                {locale === "bn" ? "সম্পূর্ণ টেকনিক্যাল ও ভ্রমণ বিবরণ" : "Complete Package Specifications"}
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#0057D9]">
                    <Plane className="h-4 w-4" />
                    <span>{locale === "bn" ? "যাওয়ার ফ্লাইট (Flights Up)" : "Flights Up"}</span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[#0F172A]">{flightsUp}</div>
                  {localizeField(pkg.flightDetails, locale) && (
                    <div className="mt-1 text-xs text-[#64748B]">{localizeField(pkg.flightDetails, locale)}</div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#0057D9]">
                    <Plane className="h-4 w-4 rotate-90" />
                    <span>{locale === "bn" ? "ফেরার ফ্লাইট (Flights Down)" : "Flights Down"}</span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[#0F172A]">{flightsDown}</div>
                  <div className="mt-1 text-xs text-[#64748B]">
                    {pkg.flightType === "transit"
                      ? locale === "bn"
                        ? "ট্রানজিট বিকল্প উপলব্ধ"
                        : "Scheduled Carrier"
                      : locale === "bn"
                        ? "সরাসরি আন্তর্জাতিক রুট"
                        : "Direct Carrier Routing"}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#0057D9]">
                    <Bus className="h-4 w-4" />
                    <span>{locale === "bn" ? "রুম ও যাতায়াত" : "Accommodation & Transport"}</span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[#0F172A]">
                    {pkg.hotelRating ? `${pkg.hotelRating}-Star Standard` : "Sanctuary Standard"}
                    {localizeField(pkg.roomSharing, locale) ? ` • ${localizeField(pkg.roomSharing, locale)}` : ""}
                  </div>
                  <div className="mt-1 text-xs text-[#64748B]">
                    {localizeField(pkg.transportation, locale) ||
                      (locale === "bn"
                        ? "এসি কোচ ও এয়ারপোর্ট ট্রান্সফার"
                        : "AC Coach & Airport Transfers Included")}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#0057D9]">
                    <HeartHandshake className="h-4 w-4" />
                    <span>{locale === "bn" ? "বিশেষ সেবাসমূহ" : "Special Services"}</span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[#0F172A]">
                    {specialSummary ||
                      (locale === "bn"
                        ? "প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী + কর্মশালা"
                        : "Training + Ziyarah + Guide + Da'ee + Workshop")}
                  </div>
                  <div className="mt-1 text-xs text-[#64748B]">
                    {locale === "bn"
                      ? "সার্বক্ষণিক বাংলাভাষী তত্ত্বাবধান"
                      : "Full Bengali-speaking spiritual & logistics escort"}
                  </div>
                </div>
              </div>
            </div>

            {/* Special Care Visual Grid */}
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-center">
                <GraduationCap className="mx-auto h-6 w-6 text-[#0057D9]" />
                <div className="mt-2 text-xs font-extrabold text-[#062B5B]">
                  {locale === "bn" ? "প্রশিক্ষণ কর্মশালা" : "Manasik Workshop"}
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-center">
                <Compass className="mx-auto h-6 w-6 text-[#10B981]" />
                <div className="mt-2 text-xs font-extrabold text-[#062B5B]">
                  {locale === "bn" ? "জিয়ারাহ ট্যুর" : "Guided Ziyarah"}
                </div>
              </div>
              <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-4 text-center">
                <Star className="mx-auto h-6 w-6 text-[#7C3AED]" />
                <div className="mt-2 text-xs font-extrabold text-[#062B5B]">
                  {locale === "bn" ? "অভিজ্ঞ দায়ী ও গাইড" : "Da'ee & Guide"}
                </div>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-center">
                <Gift className="mx-auto h-6 w-6 text-[#D97706]" />
                <div className="mt-2 text-xs font-extrabold text-[#062B5B]">
                  {isHajj
                    ? locale === "bn"
                      ? "হাজী গিফট কিট"
                      : "Pilgrim Care Kit"
                    : locale === "bn"
                      ? "শুকরান ওমরাহ গিফট"
                      : "Shukran Gift Pack"}
                </div>
              </div>
            </div>

            {/* Journey Timeline */}
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0057D9]">
                <Calendar className="h-4 w-4" />
                <span>{locale === "bn" ? "সফরের ধাপসমূহ" : "Journey Milestones"}</span>
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-[#062B5B] sm:text-2xl">
                {locale === "bn" ? "ঢাকা থেকে মক্কা-মদিনা পূর্ণাঙ্গ পরিচালনা" : "Step-by-Step Guided Experience"}
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {journeyMilestones.map((m) => (
                  <div key={m.step} className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0057D9] text-xs font-extrabold text-white">
                      {m.step}
                    </span>
                    <h3 className="mt-2.5 text-sm font-extrabold text-[#062B5B]">{m.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Included vs Excluded */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/35 p-6">
                <h2 className="flex items-center gap-2 font-extrabold text-[#062B5B]">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span>{locale === "bn" ? "অন্তর্ভুক্ত সেবাসমূহ" : "Included Services"}</span>
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {included.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-slate-50/60 p-6">
                <h2 className="flex items-center gap-2 font-extrabold text-[#062B5B]">
                  <XCircle className="h-5 w-5 text-slate-500" />
                  <span>{locale === "bn" ? "অন্তর্ভুক্ত নয়" : "Excluded Services"}</span>
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {excluded.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-[#64748B]">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {pkg.terms && localizeField(pkg.terms, locale) && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-5 text-sm text-[#64748B]">
                <strong className="text-[#062B5B]">
                  {locale === "bn" ? "শর্তাবলী ও নীতিমালা:" : "Important Terms & Conditions:"}
                </strong>{" "}
                {localizeField(pkg.terms, locale)}
              </div>
            )}
          </div>

          {/* RIGHT STICKY CONVERSION SIDEBAR */}
          <div id="book-package">
            <div className="sticky top-28 space-y-5 rounded-3xl border border-[#BFDBFE] bg-white p-6 shadow-xl shadow-[#062B5B]/10">
              <div className="rounded-2xl bg-gradient-to-br from-[#062B5B] to-[#0057D9] p-5 text-white">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  {pkg.standardPrice
                    ? locale === "bn"
                      ? "প্রিমিয়াম প্যাকেজ মূল্য"
                      : "Premium Package Fee"
                    : locale === "bn"
                      ? "মোট প্যাকেজ মূল্য"
                      : "Total Package Fee"}
                </div>
                <div className="mt-1 text-3xl font-extrabold">
                  {formatCurrency(pkg.price, pkg.currency, locale)}
                </div>
                {pkg.standardPrice ? (
                  <div className="mt-2 border-t border-white/15 pt-2 text-xs text-blue-100">
                    {locale === "bn" ? "স্ট্যান্ডার্ড প্যাকেজ:" : "Standard Option:"}{" "}
                    <strong className="text-white">
                      {formatCurrency(pkg.standardPrice, pkg.currency, locale)}
                    </strong>
                  </div>
                ) : null}
                <div className="mt-2 inline-flex items-center rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-200">
                  {localizeField(pkg.availabilityText, locale) ||
                    (locale === "bn" ? "বুকিং গ্রহণ চলছে" : "Booking Open")}{" "}
                  • {seatsCount} {locale === "bn" ? "আসন" : "seats"}
                </div>
              </div>

              <PackageActionButtons
                bookingType={type}
                itemId={pkg._id}
                itemSlug={pkg.slug}
                itemTitle={title}
                whatsappNumber={whatsappNumber}
                sourcePage={`${basePath}/${pkg.slug}`}
                locale={locale}
              />

              <a
                href={`tel:${hotline.replace(/[^\d+]/g, "")}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-bold text-[#062B5B] transition-colors hover:border-[#0057D9] hover:bg-[#EFF6FF]"
              >
                <Phone className="h-4 w-4 text-[#0057D9]" />
                <span>{locale === "bn" ? `সরাসরি কল: ${hotline}` : `Call Desk: ${hotline}`}</span>
              </a>

              <div className="space-y-2 border-t border-[#E2E8F0] pt-4 text-xs">
                <Link
                  href={isHajj ? `/${locale}/hajj/register` : `/${locale}/umrah/customize`}
                  className="flex items-center justify-between font-bold text-[#0057D9] hover:underline"
                >
                  <span>
                    {isHajj
                      ? locale === "bn"
                        ? "৩ ধাপে হজ প্রাক-নিবন্ধন করুন"
                        : "Start Step-by-Step Hajj Registration"
                      : locale === "bn"
                        ? "নিজের মতো কাস্টম ওমরাহ তৈরি করুন"
                        : "Customize Your Own Umrah Plan"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {isHajj && (
                  <Link
                    href={`/${locale}/hajj/customize`}
                    className="flex items-center justify-between font-semibold text-[#64748B] hover:text-[#0057D9]"
                  >
                    <span>{locale === "bn" ? "ফ্যামিলি/ভিআইপি কোটেশন চান" : "Request Family / VIP Quote"}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RELATED PACKAGES COMPARISON FOOTER */}
        {related.length > 0 && (
          <section className="mt-14 border-t border-[#E2E8F0] pt-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
                  {locale === "bn" ? "অন্যান্য বিকল্প তুলনা করুন" : "Explore More Tiers"}
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B]">
                  {isHajj
                    ? locale === "bn"
                      ? "অন্যান্য হজ প্যাকেজসমূহ"
                      : "Other Available Hajj Packages"
                    : locale === "bn"
                      ? "অন্যান্য ওমরাহ প্যাকেজসমূহ"
                      : "Other Available Umrah Packages"}
                </h2>
              </div>
              <Link href={basePath} className="text-sm font-bold text-[#0057D9] hover:underline">
                {locale === "bn" ? "সবগুলো দেখুন →" : "View All Packages →"}
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => {
                const relTitle = localizeField(rel.title, locale);
                const relBadge = localizeField(rel.tierBadge, locale);
                return (
                  <Link
                    key={rel._id}
                    href={`${basePath}/${rel.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition-all hover:-translate-y-1 hover:border-[#2563EB] hover:shadow-lg"
                  >
                    <div className="relative h-40 overflow-hidden bg-[#062B5B]">
                      <Image
                        src={rel.coverImage || fallbackImg}
                        alt={relTitle}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute left-3 top-3 flex gap-1.5">
                        <Badge variant="navy">{rel.durationDays} {locale === "bn" ? "দিন" : "Days"}</Badge>
                        {relBadge && <Badge variant="blue">{relBadge}</Badge>}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <h3 className="line-clamp-2 text-base font-extrabold text-[#062B5B] group-hover:text-[#0057D9]">
                        {relTitle}
                      </h3>
                      <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                        <span className="text-base font-extrabold text-[#0057D9]">
                          {formatCurrency(rel.price, rel.currency, locale)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0057D9]">
                          {locale === "bn" ? "বিস্তারিত" : "Open Page"} <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
