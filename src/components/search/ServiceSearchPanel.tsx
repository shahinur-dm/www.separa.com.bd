"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Compass,
  Globe2,
  HeartPulse,
  Landmark,
  MapPin,
  MessageCircle,
  MoonStar,
  PlaneLanding,
  PlaneTakeoff,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

export type ServiceTabKey = "hajj" | "umrah" | "visa" | "air-tickets" | "tours" | "medical";

export interface SearchCatalogData {
  hajjPkgs: Array<{
    _id: string;
    slug: string;
    title: LocalizedText;
    hajjYear: string;
    durationDays: number;
    price: number;
  }>;
  umrahPkgs: Array<{
    _id: string;
    slug: string;
    title: LocalizedText;
    travelMonth?: LocalizedText | string;
    durationDays: number;
    makkahDistanceMeters?: number;
    price: number;
  }>;
  countries: Array<{
    _id: string;
    slug: string;
    name: LocalizedText;
    flagEmoji?: string;
  }>;
  jobs: Array<{
    _id: string;
    slug: string;
    title: LocalizedText;
    countrySlug: string;
  }>;
  visaInfos: Array<{
    _id: string;
    countrySlug: string;
    visaType?: LocalizedText;
  }>;
  tickets: Array<{
    _id: string;
    origin: string;
    destination: string;
    category: string;
    airlineCode?: string;
  }>;
  airlines: Array<{
    _id: string;
    code: string;
    name: LocalizedText;
  }>;
  tours: Array<{
    _id: string;
    slug: string;
    category: "domestic" | "international";
    destination: LocalizedText;
    duration: LocalizedText;
  }>;
  medicals: Array<{
    _id: string;
    slug: string;
    serviceType: string;
    title: LocalizedText;
  }>;
}

export interface SearchActionSlot {
  label: string;
  href: string;
  isWhatsapp?: boolean;
  isExternal?: boolean;
}

export interface ServiceSearchPanelProps {
  locale: AppLocale;
  activeService: ServiceTabKey;
  catalog: SearchCatalogData;
  initialValues?: Record<string, string>;
  leftAction?: SearchActionSlot;
  rightAction?: SearchActionSlot;
  searchButtonLabel?: string;
  hideTabs?: boolean;
  compact?: boolean;
  onUserInteract?: () => void;
  onSearchApplied?: (params: Record<string, string>) => void;
}

const SERVICE_TABS: Array<{
  key: ServiceTabKey;
  route: string;
  label: LocalizedText;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: "hajj",
    route: "/hajj",
    label: { en: "Hajj", bn: "হজ" },
    Icon: Landmark,
  },
  {
    key: "umrah",
    route: "/umrah",
    label: { en: "Umrah", bn: "ওমরাহ" },
    Icon: MoonStar,
  },
  {
    key: "visa",
    route: "/visa",
    label: { en: "Visa & Jobs", bn: "ভিসা ও চাকরি" },
    Icon: Briefcase,
  },
  {
    key: "air-tickets",
    route: "/air-tickets",
    label: { en: "Air Ticket", bn: "এয়ার টিকেট" },
    Icon: PlaneTakeoff,
  },
  {
    key: "tours",
    route: "/tours",
    label: { en: "Tour Package", bn: "ট্যুর প্যাকেজ" },
    Icon: Compass,
  },
  {
    key: "medical",
    route: "/medical-support",
    label: { en: "Medical", bn: "মেডিকেল" },
    Icon: HeartPulse,
  },
];

export function ServiceNavStrip({
  locale,
  activeService,
  onUserInteract,
  floatingOverlap = true,
}: {
  locale: AppLocale;
  activeService: ServiceTabKey;
  onUserInteract?: () => void;
  floatingOverlap?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative z-30 flex justify-center px-2">
      <nav
        aria-label={locale === "bn" ? "দ্রুত সেবা নেভিগেশন" : "Service Quick Navigation"}
        className={`${
          floatingOverlap ? "-mb-6 sm:-mb-7" : ""
        } grid w-full max-w-3xl grid-cols-3 gap-1 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-[0_14px_34px_-10px_rgba(6,43,91,0.22)] sm:flex sm:w-auto sm:flex-wrap sm:justify-center sm:gap-1 sm:px-3 sm:py-2`}
      >
        {SERVICE_TABS.map((tab) => {
          const Icon = tab.Icon;
          const isActive = tab.key === activeService;
          const href = `/${locale}${tab.route}`;
          return (
            <Link
              key={tab.key}
              href={href}
              scroll={true}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onUserInteract?.()}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center text-xs font-bold transition-colors sm:flex-row sm:gap-2 sm:px-3.5 sm:py-2.5 sm:text-sm ${
                isActive
                  ? "bg-[#EFF6FF] text-[#0057D9]"
                  : "text-[#0F172A] hover:bg-[#EFF6FF]/60 hover:text-[#0057D9]"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? "text-[#0057D9]" : "text-[#64748B]"
                }`}
              />
              <span className="leading-tight whitespace-nowrap">
                {localizeField(tab.label, locale)}
              </span>
              {isActive &&
                (prefersReducedMotion ? (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full bg-[#0057D9]" />
                ) : (
                  <motion.span
                    layoutId="serviceTabActiveUnderline"
                    className="absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full bg-[#0057D9]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                ))}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function ServiceSearchPanel({
  locale,
  activeService,
  catalog,
  initialValues,
  leftAction,
  rightAction,
  searchButtonLabel,
  hideTabs = false,
  compact = false,
  onUserInteract,
  onSearchApplied,
}: ServiceSearchPanelProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  // Store values per service in a flat object keyed by param name
  const [values, setValues] = useState<Record<string, string>>(() => initialValues || {});
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync incoming URL query values when landing page searchParams change externally
  const initialSig = JSON.stringify(initialValues || {});
  useEffect(() => {
    if (initialValues) {
      setValues(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSig]);

  const setField = (key: string, val: string) => {
    onUserInteract?.();
    setErrorMsg("");
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  // Dynamic options derived solely from published MongoDB records
  const hajjYears = useMemo(
    () => Array.from(new Set(catalog.hajjPkgs.map((p) => p.hajjYear).filter(Boolean))),
    [catalog.hajjPkgs]
  );
  const hajjDurations = useMemo(
    () => Array.from(new Set(catalog.hajjPkgs.map((p) => p.durationDays).filter(Boolean))).sort((a, b) => a - b),
    [catalog.hajjPkgs]
  );
  const umrahMonths = useMemo(
    () =>
      Array.from(
        new Set(
          catalog.umrahPkgs
            .map((p) =>
              typeof p.travelMonth === "string"
                ? p.travelMonth
                : localizeField(p.travelMonth, locale)
            )
            .filter((m): m is string => Boolean(m))
        )
      ),
    [catalog.umrahPkgs, locale]
  );
  const umrahDurations = useMemo(
    () => Array.from(new Set(catalog.umrahPkgs.map((p) => p.durationDays).filter(Boolean))).sort((a, b) => a - b),
    [catalog.umrahPkgs]
  );

  const selectedCountry = values.country || "";
  const filteredJobs = useMemo(
    () =>
      selectedCountry
        ? catalog.jobs.filter((j) => j.countrySlug === selectedCountry)
        : catalog.jobs,
    [catalog.jobs, selectedCountry]
  );
  const visaCategories = useMemo(() => {
    const source = selectedCountry
      ? catalog.visaInfos.filter((v) => v.countrySlug === selectedCountry)
      : catalog.visaInfos;
    return Array.from(
      new Set(source.map((v) => localizeField(v.visaType, locale)).filter(Boolean))
    );
  }, [catalog.visaInfos, selectedCountry, locale]);

  const ticketOrigins = useMemo(
    () => Array.from(new Set(catalog.tickets.map((t) => t.origin).filter(Boolean))),
    [catalog.tickets]
  );
  const ticketDestinations = useMemo(
    () => Array.from(new Set(catalog.tickets.map((t) => t.destination).filter(Boolean))),
    [catalog.tickets]
  );

  const selectedTourCat = values.category || "";
  const tourDestinations = useMemo(() => {
    const list = selectedTourCat
      ? catalog.tours.filter((t) => t.category === selectedTourCat)
      : catalog.tours;
    return Array.from(new Set(list.map((t) => t.destination?.en).filter(Boolean)));
  }, [catalog.tours, selectedTourCat]);

  const tourDurations = useMemo(
    () => Array.from(new Set(catalog.tours.map((t) => t.duration?.en).filter(Boolean))),
    [catalog.tours]
  );

  const hasFilters = useMemo(
    () => Object.values(values).some((v) => Boolean(v && v.trim())),
    [values]
  );

  const currentTabMeta =
    SERVICE_TABS.find((t) => t.key === activeService) || SERVICE_TABS[0]!;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUserInteract?.();

    if (
      activeService === "air-tickets" &&
      values.departureDate &&
      values.returnDate &&
      values.returnDate < values.departureDate
    ) {
      setErrorMsg(
        locale === "bn"
          ? "ফেরার তারিখ যাওয়ার তারিখের আগে হতে পারবে না।"
          : "Return date cannot be earlier than departure date."
      );
      return;
    }

    setErrorMsg("");
    setIsSubmitting(true);

    const cleanParams: Record<string, string> = {};
    for (const [k, v] of Object.entries(values)) {
      if (v && v.trim()) {
        cleanParams[k] = v.trim();
      }
    }

    if (onSearchApplied) {
      onSearchApplied(cleanParams);
    }

    const qs = new URLSearchParams(cleanParams).toString();
    const targetUrl = `/${locale}${currentTabMeta.route}${qs ? `?${qs}` : ""}#results`;
    router.push(targetUrl);

    setTimeout(() => {
      setIsSubmitting(false);
      if (typeof document !== "undefined") {
        const el = document.getElementById("results");
        if (el) {
          el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
        }
      }
    }, 150);
  };

  const handleReset = () => {
    onUserInteract?.();
    setValues({});
    setErrorMsg("");
    if (onSearchApplied) {
      onSearchApplied({});
      router.push(`/${locale}${currentTabMeta.route}#results`);
    }
  };

  const fieldBoxClass =
    "group flex flex-col justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 transition-colors focus-within:border-[#0057D9] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0057D9]/15";
  const labelClass =
    "mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]";
  const controlClass =
    "w-full bg-transparent text-sm font-semibold text-[#0F172A] outline-none placeholder:font-normal placeholder:text-[#94A3B8]";

  const renderFields = () => {
    switch (activeService) {
      case "hajj":
        return (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className={fieldBoxClass}>
              <label htmlFor="search-hajj-year" className={labelClass}>
                <Calendar className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "হজের বছর" : "Hajj Year"}</span>
              </label>
              <select
                id="search-hajj-year"
                name="year"
                value={values.year || ""}
                onChange={(e) => setField("year", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল বছর" : "All Years"}</option>
                {hajjYears.map((y) => (
                  <option key={y} value={y}>
                    {locale === "bn" ? `হজ ${y}` : `Hajj ${y}`}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-hajj-pkg" className={labelClass}>
                <Landmark className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "উপলব্ধ প্যাকেজ" : "Available Package"}</span>
              </label>
              <select
                id="search-hajj-pkg"
                name="package"
                value={values.package || ""}
                onChange={(e) => setField("package", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল প্যাকেজ" : "All Packages"}</option>
                {catalog.hajjPkgs.map((p) => (
                  <option key={p._id} value={p.slug}>
                    {localizeField(p.title, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-hajj-dur" className={labelClass}>
                <Clock className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "সময়কাল" : "Duration"}</span>
              </label>
              <select
                id="search-hajj-dur"
                name="duration"
                value={values.duration || ""}
                onChange={(e) => setField("duration", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "যেকোনো সময়কাল" : "Any Duration"}</option>
                {hajjDurations.map((d) => (
                  <option key={d} value={String(d)}>
                    {d} {locale === "bn" ? "দিন" : "Days"}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-hajj-price" className={labelClass}>
                <Tag className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "মূল্য সীমা" : "Price Range"}</span>
              </label>
              <select
                id="search-hajj-price"
                name="priceRange"
                value={values.priceRange || ""}
                onChange={(e) => setField("priceRange", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল বাজেট" : "Any Budget"}</option>
                <option value="under-700k">
                  {locale === "bn" ? "৭,০০,০০০ টাকা পর্যন্ত" : "Up to BDT 7,00,000"}
                </option>
                <option value="700k-900k">
                  {locale === "bn" ? "৭,০০,০০০ – ৯,০০,০০০ টাকা" : "BDT 7,00,000 – 9,00,000"}
                </option>
                <option value="900k-plus">
                  {locale === "bn" ? "৯,০০,০০০+ টাকা (ভিআইপি)" : "BDT 9,00,000+ (VIP)"}
                </option>
              </select>
            </div>
          </div>
        );

      case "umrah":
        return (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className={fieldBoxClass}>
              <label htmlFor="search-umrah-month" className={labelClass}>
                <Calendar className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "ভ্রমণের মাস" : "Travel Month"}</span>
              </label>
              <select
                id="search-umrah-month"
                name="month"
                value={values.month || ""}
                onChange={(e) => setField("month", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল মাস" : "All Months"}</option>
                {umrahMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-umrah-pkg" className={labelClass}>
                <MoonStar className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "প্যাকেজ নির্বাচন" : "Package Selection"}</span>
              </label>
              <select
                id="search-umrah-pkg"
                name="package"
                value={values.package || ""}
                onChange={(e) => setField("package", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল প্যাকেজ" : "All Packages"}</option>
                {catalog.umrahPkgs.map((p) => (
                  <option key={p._id} value={p.slug}>
                    {localizeField(p.title, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-umrah-dur" className={labelClass}>
                <Clock className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "সময়কাল" : "Duration"}</span>
              </label>
              <select
                id="search-umrah-dur"
                name="duration"
                value={values.duration || ""}
                onChange={(e) => setField("duration", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "যেকোনো দিন" : "Any Duration"}</option>
                {umrahDurations.map((d) => (
                  <option key={d} value={String(d)}>
                    {d} {locale === "bn" ? "দিন" : "Days"}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-umrah-dist" className={labelClass}>
                <Building2 className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "হোটেল দূরত্ব" : "Hotel Distance"}</span>
              </label>
              <select
                id="search-umrah-dist"
                name="distance"
                value={values.distance || ""}
                onChange={(e) => setField("distance", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "যেকোনো দূরত্ব" : "Any Distance"}</option>
                <option value="0-500">{locale === "bn" ? "০ – ৫০০ মিটার" : "0 – 500m from Haram"}</option>
                <option value="0-800">{locale === "bn" ? "০ – ৮০০ মিটার" : "Within 800m"}</option>
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-umrah-price" className={labelClass}>
                <Tag className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "মূল্য সীমা" : "Price Range"}</span>
              </label>
              <select
                id="search-umrah-price"
                name="priceRange"
                value={values.priceRange || ""}
                onChange={(e) => setField("priceRange", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "যেকোনো মূল্য" : "Any Price"}</option>
                <option value="under-160k">
                  {locale === "bn" ? "১,৬০,০০০ টাকা পর্যন্ত" : "Up to BDT 1,60,000"}
                </option>
                <option value="160k-plus">
                  {locale === "bn" ? "১,৬০,০০০+ টাকা" : "BDT 1,60,000+"}
                </option>
              </select>
            </div>
          </div>
        );

      case "visa":
        return (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className={fieldBoxClass}>
              <label htmlFor="search-visa-country" className={labelClass}>
                <Globe2 className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "গন্তব্য দেশ" : "Country"}</span>
              </label>
              <select
                id="search-visa-country"
                name="country"
                value={values.country || ""}
                onChange={(e) => setField("country", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল অনুমোদিত দেশ" : "All Countries"}</option>
                {catalog.countries.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.flagEmoji ? `${c.flagEmoji} ` : ""}
                    {localizeField(c.name, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-visa-position" className={labelClass}>
                <Briefcase className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "চাকরির পদবি" : "Job Position"}</span>
              </label>
              <select
                id="search-visa-position"
                name="position"
                value={values.position || ""}
                onChange={(e) => setField("position", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল পদবি" : "All Positions"}</option>
                {filteredJobs.map((j) => (
                  <option key={j._id} value={j.title.en}>
                    {localizeField(j.title, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-visa-category" className={labelClass}>
                <ShieldCheck className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "ভিসা / সেবার ধরন" : "Visa / Service Category"}</span>
              </label>
              <select
                id="search-visa-category"
                name="visaCategory"
                value={values.visaCategory || ""}
                onChange={(e) => setField("visaCategory", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল ক্যাটাগরি" : "All Categories"}</option>
                {visaCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );

      case "air-tickets":
        return (
          <div
            className={`grid gap-3 ${
              compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
            }`}
          >
            <div className={fieldBoxClass}>
              <label htmlFor="search-air-origin" className={labelClass}>
                <PlaneTakeoff className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "যাত্রা (From)" : "From"}</span>
              </label>
              <select
                id="search-air-origin"
                name="origin"
                value={values.origin || ""}
                onChange={(e) => setField("origin", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল বিমানবন্দর" : "Any Origin"}</option>
                {ticketOrigins.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-air-dest" className={labelClass}>
                <PlaneLanding className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "গন্তব্য (To)" : "To"}</span>
              </label>
              <select
                id="search-air-dest"
                name="destination"
                value={values.destination || ""}
                onChange={(e) => setField("destination", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল গন্তব্য" : "Any Destination"}</option>
                {ticketDestinations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-air-dep" className={labelClass}>
                <Calendar className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "যাত্রার তারিখ" : "Departure Date"}</span>
              </label>
              <input
                id="search-air-dep"
                type="date"
                name="departureDate"
                value={values.departureDate || ""}
                onChange={(e) => setField("departureDate", e.target.value)}
                className={controlClass}
              />
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-air-ret" className={labelClass}>
                <Calendar className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "ফেরার তারিখ" : "Return Date"}</span>
              </label>
              <input
                id="search-air-ret"
                type="date"
                name="returnDate"
                value={values.returnDate || ""}
                onChange={(e) => setField("returnDate", e.target.value)}
                className={controlClass}
              />
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-air-airline" className={labelClass}>
                <Sparkles className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "এয়ারলাইন" : "Airline"}</span>
              </label>
              <select
                id="search-air-airline"
                name="airline"
                value={values.airline || ""}
                onChange={(e) => setField("airline", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল এয়ারলাইন" : "All Airlines"}</option>
                {catalog.airlines.map((a) => (
                  <option key={a._id} value={a.code}>
                    {localizeField(a.name, locale)} ({a.code})
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-air-cat" className={labelClass}>
                <Tag className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "ফেয়ার ক্যাটাগরি" : "Fare Category"}</span>
              </label>
              <select
                id="search-air-cat"
                name="category"
                value={values.category || ""}
                onChange={(e) => setField("category", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল ফেয়ার" : "All Fares"}</option>
                <option value="expat">
                  {locale === "bn" ? "প্রবাসী স্পেশাল ফেয়ার" : "Expat Special Fare"}
                </option>
                <option value="umrah">
                  {locale === "bn" ? "ওমরাহ স্পেশাল ফেয়ার" : "Umrah Special Fare"}
                </option>
              </select>
            </div>
          </div>
        );

      case "tours":
        return (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className={fieldBoxClass}>
              <label htmlFor="search-tour-cat" className={labelClass}>
                <Globe2 className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "ভ্রমণের ধরন" : "Domestic / International"}</span>
              </label>
              <select
                id="search-tour-cat"
                name="category"
                value={values.category || ""}
                onChange={(e) => {
                  onUserInteract?.();
                  setValues((prev) => ({ ...prev, category: e.target.value, destination: "" }));
                }}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল ট্যুর" : "All Tour Types"}</option>
                <option value="domestic">{locale === "bn" ? "দেশীয় ট্যুর" : "Domestic Tour"}</option>
                <option value="international">
                  {locale === "bn" ? "আন্তর্জাতিক ট্যুর" : "International Tour"}
                </option>
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-tour-dest" className={labelClass}>
                <MapPin className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "দেশ বা গন্তব্য" : "Country / Destination"}</span>
              </label>
              <select
                id="search-tour-dest"
                name="destination"
                value={values.destination || ""}
                onChange={(e) => setField("destination", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল গন্তব্য" : "All Destinations"}</option>
                {tourDestinations.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-tour-dur" className={labelClass}>
                <Clock className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "ভ্রমণ সময়কাল" : "Duration"}</span>
              </label>
              <select
                id="search-tour-dur"
                name="duration"
                value={values.duration || ""}
                onChange={(e) => setField("duration", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "যেকোনো সময়কাল" : "Any Duration"}</option>
                {tourDurations.map((dur) => (
                  <option key={dur} value={dur}>
                    {dur}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );

      case "medical":
        return (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className={fieldBoxClass}>
              <label htmlFor="search-med-type" className={labelClass}>
                <HeartPulse className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "মেডিকেল সেবার ধরন" : "Medical Service"}</span>
              </label>
              <select
                id="search-med-type"
                name="serviceType"
                value={values.serviceType || ""}
                onChange={(e) => setField("serviceType", e.target.value)}
                className={controlClass}
              >
                <option value="">{locale === "bn" ? "সকল মেডিকেল সেবা" : "All Medical Services"}</option>
                {catalog.medicals.map((m) => (
                  <option key={m._id} value={m.serviceType}>
                    {localizeField(m.title, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div className={fieldBoxClass}>
              <label htmlFor="search-med-q" className={labelClass}>
                <Search className="h-3.5 w-3.5 text-[#0057D9]" />
                <span>{locale === "bn" ? "প্রয়োজনীয় নির্দেশনা খুঁজুন" : "Keyword / Document"}</span>
              </label>
              <input
                id="search-med-q"
                type="text"
                name="q"
                value={values.q || ""}
                onChange={(e) => setField("q", e.target.value)}
                placeholder={
                  locale === "bn"
                    ? "যেমন: GAMCA Slip, Fit Card, Wafid..."
                    : "e.g. GAMCA Slip, Fit Card, Medical Test..."
                }
                className={controlClass}
              />
            </div>
          </div>
        );
    }
  };

  const resolveActionHref = (slot: SearchActionSlot) => {
    if (slot.isWhatsapp || slot.href.startsWith("http")) return slot.href;
    return `/${locale}${slot.href.startsWith("/") ? slot.href : `/${slot.href}`}`;
  };

  const renderSlotButton = (slot: SearchActionSlot, variant: "left" | "right") => {
    const resolved = resolveActionHref(slot);
    if (slot.isWhatsapp) {
      return (
        <a
          href={resolved}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span className="truncate">{slot.label}</span>
        </a>
      );
    }

    const baseStyle =
      variant === "left"
        ? "border border-[#0057D9]/25 bg-[#EFF6FF] text-[#0057D9] hover:border-[#0057D9] hover:bg-[#DBEAFE]"
        : "border border-[#E2E8F0] bg-white text-[#062B5B] hover:border-[#0057D9] hover:text-[#0057D9]";

    if (slot.isExternal || resolved.startsWith("http")) {
      return (
        <a
          href={resolved}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-all ${baseStyle}`}
        >
          <span className="truncate">{slot.label}</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </a>
      );
    }

    return (
      <Link
        href={resolved}
        className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-all ${baseStyle}`}
      >
        <span className="truncate">{slot.label}</span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </Link>
    );
  };

  const hasSideSlots = Boolean(leftAction || rightAction);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 mx-auto w-full max-w-6xl"
    >
      {/* TOP CONTAINER: Floating Service Navigation Tabs */}
      {!hideTabs && (
        <ServiceNavStrip
          locale={locale}
          activeService={activeService}
          onUserInteract={onUserInteract}
          floatingOverlap={true}
        />
      )}

      {/* BOTTOM CONTAINER: Premium Rounded White Search Card */}
      <form
        method="get"
        action={`/${locale}${currentTabMeta.route}`}
        onSubmit={handleSubmit}
        role="search"
        aria-label={
          locale === "bn"
            ? `${localizeField(currentTabMeta.label, locale)} অনুসন্ধান`
            : `${localizeField(currentTabMeta.label, locale)} Search`
        }
        className={`relative z-20 rounded-[24px] border border-[#E2E8F0] bg-white shadow-[0_22px_50px_-14px_rgba(6,43,91,0.20)] ${
          hideTabs
            ? compact
              ? "p-5 sm:p-6"
              : "p-5 sm:p-7"
            : "px-4 pb-5 pt-10 sm:px-7 sm:pb-6 sm:pt-11"
        }`}
      >
        {renderFields()}

        {errorMsg && (
          <p role="alert" className="mt-3 text-center text-xs font-semibold text-red-600">
            {errorMsg}
          </p>
        )}

        {/* Bottom Action Row: Left Banner CTA | Geometrically Centered Search | Right Banner CTA */}
        {hasSideSlots ? (
          <div className="mt-5 grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
            <div className="order-2 flex flex-wrap justify-center gap-2 md:order-1 md:justify-start">
              {leftAction && renderSlotButton(leftAction, "left")}
            </div>

            <div className="order-1 flex flex-wrap items-center justify-center gap-2 md:order-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0057D9] px-8 text-sm font-extrabold text-white shadow-md shadow-[#0057D9]/25 transition-all hover:bg-[#062B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057D9] disabled:opacity-70 md:w-auto"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span>{searchButtonLabel || (locale === "bn" ? "অনুসন্ধান করুন" : "Search")}</span>
              </button>
              {hasFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#64748B] hover:border-[#0057D9] hover:text-[#0057D9]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{locale === "bn" ? "রিসেট" : "Clear"}</span>
                </button>
              )}
            </div>

            <div className="order-3 flex flex-wrap justify-center gap-2 md:justify-end">
              {rightAction && renderSlotButton(rightAction, "right")}
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0057D9] px-8 text-sm font-extrabold text-white shadow-md shadow-[#0057D9]/25 transition-all hover:bg-[#062B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057D9] disabled:opacity-70 sm:w-auto"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span>{searchButtonLabel || (locale === "bn" ? "অনুসন্ধান করুন" : "Search")}</span>
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-xs font-bold text-[#64748B] hover:border-[#0057D9] hover:text-[#0057D9]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{locale === "bn" ? "ফিল্টার মুছুন" : "Clear Filters"}</span>
              </button>
            )}
          </div>
        )}
      </form>
    </motion.div>
  );
}
