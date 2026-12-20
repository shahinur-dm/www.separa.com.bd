"use client";

import { useState, useMemo, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  Globe2,
  MessageCircle,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Badge, Input } from "@/components/ui/primitives";
import { CountryFlag } from "@/components/shared/CountryFlag";
import {
  buildWhatsAppUrl,
  formatDate,
  localizeField,
  type AppLocale,
  type LocalizedText,
} from "@/lib/utils";

type LocalizedList = { en?: string[]; bn?: string[] };

export interface VerificationLinkDTO {
  _id: string;
  category: "visa" | "document";
  serviceType?: string;
  countrySlug: string;
  countryName: LocalizedText;
  flagEmoji: string;
  visaCategory?: LocalizedText;
  serviceName: LocalizedText;
  portalUrl: string;
  sourceReference?: string;
  requiredInfo: LocalizedText;
  passportRequirements?: LocalizedText;
  requiredDocuments?: LocalizedList;
  instructions: LocalizedText;
  instructionSteps?: LocalizedList;
  description: LocalizedText;
  lastVerifiedDate?: string | null;
}

export interface CountryOptionDTO {
  _id: string;
  slug: string;
  code: string;
  name: LocalizedText;
  flagEmoji?: string;
  isVerificationVisible?: boolean;
}

export interface VisaInfoGuideDTO {
  _id: string;
  countrySlug: string;
  title: LocalizedText;
  visaType?: LocalizedText;
  processingTime?: LocalizedText;
  validity?: LocalizedText;
  requiredDocuments?: LocalizedList;
  processSteps?: LocalizedList;
  feesNote?: LocalizedText;
  description?: LocalizedText;
}

type StepNumber = 1 | 2 | 3 | 4;

interface CombinedServiceItem {
  id: string;
  kind: "portal" | "guide";
  serviceType: string;
  title: LocalizedText;
  visaCategory?: LocalizedText;
  description: LocalizedText;
  portalUrl?: string;
  sourceReference?: string;
  requiredInfo?: LocalizedText;
  passportRequirements?: LocalizedText;
  requiredDocuments: string[];
  instructionSteps: string[];
  processingTime?: string;
  validity?: string;
  lastVerifiedDate?: string | null;
  countrySlug: string;
  countryName: LocalizedText;
}

const GCC_COUNTRIES = new Set(["saudi-arabia", "kuwait", "qatar", "uae", "oman", "bahrain"]);

export function VerificationHubClient({
  links,
  countries = [],
  visaInfos = [],
  whatsappNumber = "+8801805051199",
  locale,
  initialCountry = "",
  initialService = "",
  initialStep = "",
}: {
  links: VerificationLinkDTO[];
  countries?: CountryOptionDTO[];
  visaInfos?: VisaInfoGuideDTO[];
  whatsappNumber?: string;
  locale: AppLocale;
  initialCountry?: string;
  initialService?: string;
  initialStep?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  const countryOptions = useMemo(() => {
    const map = new Map<string, { slug: string; name: LocalizedText; serviceCount: number }>();

    for (const c of countries) {
      if (c.isVerificationVisible === false || c.slug === "others") continue;
      map.set(c.slug, { slug: c.slug, name: c.name, serviceCount: 0 });
    }

    for (const l of links) {
      if (l.countrySlug === "global") continue;
      if (!map.has(l.countrySlug)) {
        map.set(l.countrySlug, {
          slug: l.countrySlug,
          name: l.countryName,
          serviceCount: 0,
        });
      }
    }

    if (!map.has("bangladesh")) {
      map.set("bangladesh", {
        slug: "bangladesh",
        name: { en: "Bangladesh (Docs & Medical)", bn: "বাংলাদেশ (ডকুমেন্ট ও মেডিকেল)" },
        serviceCount: 0,
      });
    }

    for (const [slug, entry] of map.entries()) {
      const portalMatches = links.filter((l) => l.countrySlug === slug).length;
      const guideMatches = visaInfos.filter((v) => v.countrySlug === slug).length;
      entry.serviceCount = Math.max(portalMatches + guideMatches, 1);
    }

    return Array.from(map.values());
  }, [countries, links, visaInfos]);

  const resolveInitialServiceMatch = useMemo(() => {
    if (!initialService) return null;
    const match = links.find(
      (l) => l.serviceType === initialService || l._id === initialService
    );
    return match || null;
  }, [initialService, links]);

  const [step, setStep] = useState<StepNumber>(() => {
    if (initialCountry && resolveInitialServiceMatch) return 3;
    if (initialCountry) return 2;
    if (resolveInitialServiceMatch) return 3;
    if (initialStep === "requirements") return 1;
    return 1;
  });

  const [selectedCountrySlug, setSelectedCountrySlug] = useState<string>(() => {
    if (initialCountry) return initialCountry;
    if (resolveInitialServiceMatch) {
      return resolveInitialServiceMatch.countrySlug === "global"
        ? "bangladesh"
        : resolveInitialServiceMatch.countrySlug;
    }
    return "";
  });

  const [selectedServiceId, setSelectedServiceId] = useState<string>(() => {
    return resolveInitialServiceMatch?._id || "";
  });

  const [countrySearch, setCountrySearch] = useState("");
  const [directorySearch, setDirectorySearch] = useState("");
  const [directoryFilter, setDirectoryFilter] = useState<"all" | "visa" | "document">("all");
  const [openAccordion, setOpenAccordion] = useState<"docs" | "steps" | "both">("both");

  useEffect(() => {
    if (initialCountry && initialCountry !== selectedCountrySlug) {
      setSelectedCountrySlug(initialCountry);
      setStep(initialService ? 3 : 2);
    }
    if (initialService && resolveInitialServiceMatch) {
      setSelectedServiceId(resolveInitialServiceMatch._id);
      setStep(3);
    }
  }, [initialCountry, initialService, resolveInitialServiceMatch, selectedCountrySlug]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return countryOptions;
    return countryOptions.filter(
      (c) =>
        c.name.en.toLowerCase().includes(q) ||
        (c.name.bn || "").toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q)
    );
  }, [countryOptions, countrySearch]);

  const selectedCountryMeta = useMemo(
    () => countryOptions.find((c) => c.slug === selectedCountrySlug) || null,
    [countryOptions, selectedCountrySlug]
  );

  const applicableServices = useMemo<CombinedServiceItem[]>(() => {
    if (!selectedCountrySlug) return [];

    const results: CombinedServiceItem[] = [];
    const seenIds = new Set<string>();

    for (const l of links) {
      const matchesCountry =
        l.countrySlug === selectedCountrySlug ||
        (selectedCountrySlug === "bangladesh" && l.countrySlug === "global") ||
        (GCC_COUNTRIES.has(selectedCountrySlug) && l.serviceType === "medical-status") ||
        (selectedCountrySlug !== "bangladesh" &&
          l.countrySlug === "bangladesh" &&
          (l.serviceType === "police-clearance" || l.serviceType === "bmet-verification"));

      if (!matchesCountry) continue;
      if (seenIds.has(l._id)) continue;
      seenIds.add(l._id);

      const docs = (locale === "bn" ? l.requiredDocuments?.bn : l.requiredDocuments?.en) || [];
      const fallbackDocs = docs.length > 0 ? docs : l.requiredDocuments?.en || [];
      const stepsList = (locale === "bn" ? l.instructionSteps?.bn : l.instructionSteps?.en) || [];
      const fallbackSteps =
        stepsList.length > 0
          ? stepsList
          : l.instructionSteps?.en?.length
            ? l.instructionSteps.en
            : [localizeField(l.instructions, locale)].filter(Boolean);

      results.push({
        id: l._id,
        kind: "portal",
        serviceType: l.serviceType || (l.category === "visa" ? "visa-check" : "document-check"),
        title: l.serviceName,
        visaCategory: l.visaCategory,
        description: l.description,
        portalUrl: l.portalUrl,
        sourceReference: l.sourceReference || l.portalUrl,
        requiredInfo: l.requiredInfo,
        passportRequirements: l.passportRequirements,
        requiredDocuments: fallbackDocs,
        instructionSteps: fallbackSteps,
        lastVerifiedDate: l.lastVerifiedDate,
        countrySlug: l.countrySlug,
        countryName: l.countryName,
      });
    }

    for (const guide of visaInfos.filter((v) => v.countrySlug === selectedCountrySlug)) {
      const docs =
        (locale === "bn" ? guide.requiredDocuments?.bn : guide.requiredDocuments?.en) ||
        guide.requiredDocuments?.en ||
        [];
      const stepsList =
        (locale === "bn" ? guide.processSteps?.bn : guide.processSteps?.en) ||
        guide.processSteps?.en ||
        [];

      results.push({
        id: `guide-${guide._id}`,
        kind: "guide",
        serviceType: "visa-requirements",
        title: guide.title,
        visaCategory: guide.visaType,
        description: guide.description || { en: "", bn: "" },
        portalUrl: results.find((r) => r.kind === "portal")?.portalUrl,
        sourceReference:
          localizeField(guide.feesNote, locale) ||
          (locale === "bn" ? "অফিশিয়াল ভিসা নির্দেশিকা" : "Country Visa Requirements Guide"),
        requiredInfo: {
          en: localizeField(guide.visaType, "en"),
          bn: localizeField(guide.visaType, "bn"),
        },
        passportRequirements: {
          en: "Valid passport with 6–18 months remaining validity prior to deployment.",
          bn: "বিদেশগমনের পূর্বে ৬–১৮ মাস মেয়াদসহ বৈধ পাসপোর্ট।",
        },
        requiredDocuments: docs,
        instructionSteps: stepsList,
        processingTime: localizeField(guide.processingTime, locale),
        validity: localizeField(guide.validity, locale),
        countrySlug: guide.countrySlug,
        countryName: selectedCountryMeta?.name || { en: selectedCountrySlug, bn: selectedCountrySlug },
      });
    }

    return results;
  }, [selectedCountrySlug, links, visaInfos, locale, selectedCountryMeta]);

  const activeService = useMemo(
    () =>
      applicableServices.find((s) => s.id === selectedServiceId) ||
      applicableServices[0] ||
      null,
    [applicableServices, selectedServiceId]
  );

  const handleSelectCountry = (slug: string) => {
    setSelectedCountrySlug(slug);
    setSelectedServiceId("");
    setStep(2);
  };

  const handleSelectService = (svc: CombinedServiceItem) => {
    setSelectedServiceId(svc.id);
    setStep(3);
  };

  const resetFlow = () => {
    setSelectedCountrySlug("");
    setSelectedServiceId("");
    setStep(1);
  };

  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return links.filter((l) => {
      if (directoryFilter !== "all" && l.category !== directoryFilter) return false;
      if (!q) return true;
      const text = `${l.countryName.en} ${l.countryName.bn || ""} ${l.serviceName.en} ${l.serviceName.bn || ""} ${l.description.en}`.toLowerCase();
      return text.includes(q);
    });
  }, [links, directorySearch, directoryFilter]);

  const stepLabels = [
    { num: 1 as StepNumber, en: "Select Country", bn: "দেশ নির্বাচন" },
    { num: 2 as StepNumber, en: "Select Service", bn: "সেবা নির্বাচন" },
    { num: 3 as StepNumber, en: "Requirements", bn: "প্রয়োজনীয়তা ও ধাপ" },
    { num: 4 as StepNumber, en: "Verify Now", bn: "যাচাই করুন" },
  ];

  return (
    <div className="space-y-12" data-testid="verification-hub">
      {/* Interactive 4-Step Verification Wizard Card */}
      <div className="overflow-hidden rounded-3xl border border-[#BFDBFE] bg-white shadow-sm">
        <div className="border-b border-[#E2E8F0] bg-[#062B5B] px-4 py-4 text-white sm:px-7">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {stepLabels.map((s) => {
              const isCurrent = step === s.num;
              const isCompleted = step > s.num;
              const canJump =
                s.num === 1 ||
                (s.num === 2 && Boolean(selectedCountrySlug)) ||
                (s.num >= 3 && Boolean(selectedCountrySlug && activeService));

              return (
                <button
                  key={s.num}
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(s.num)}
                  data-testid={`verify-step-btn-${s.num}`}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all ${
                    isCurrent
                      ? "bg-[#0057D9] text-white shadow-sm"
                      : isCompleted
                        ? "bg-white/15 text-blue-50 hover:bg-white/25"
                        : "bg-white/5 text-blue-200/70 disabled:cursor-not-allowed"
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      isCurrent
                        ? "bg-white text-[#0057D9]"
                        : isCompleted
                          ? "bg-emerald-500 text-white"
                          : "bg-white/15 text-blue-100"
                    }`}
                  >
                    {isCompleted ? "✓" : s.num}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider opacity-80">
                      {locale === "bn" ? `ধাপ ০${s.num}` : `STEP 0${s.num}`}
                    </div>
                    <div className="truncate text-xs font-bold">
                      {locale === "bn" ? s.bn : s.en}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#062B5B] sm:text-2xl">
                      {locale === "bn"
                        ? "ধাপ ১: দেশ বা যাচাই ক্যাটাগরি নির্বাচন করুন"
                        : "Step 1: Select Destination Country"}
                    </h2>
                    <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                      {locale === "bn"
                        ? "সংশ্লিষ্ট দেশের ভিসা যাচাই পোর্টাল ও প্রয়োজনীয় কাগজপত্র দেখতে দেশ সিলেক্ট করুন।"
                        : "Choose a destination country to view eligible visa verification portals and document checklists."}
                    </p>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                    <Input
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder={
                        locale === "bn"
                          ? "দেশ খুঁজুন (যেমন: মালদ্বীপ, সৌদি)..."
                          : "Search country (e.g. Maldives, Saudi)..."
                      }
                      aria-label={locale === "bn" ? "দেশ খুঁজুন" : "Search country"}
                      className="pl-10"
                    />
                  </div>
                </div>

                {filteredCountries.length === 0 ? (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-8 text-center text-sm text-[#64748B]">
                    {locale === "bn"
                      ? "এই নামে কোনো দেশ পাওয়া যায়নি।"
                      : "No configured country matched your search."}
                  </div>
                ) : (
                  <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {filteredCountries.map((c) => {
                      const isSel = selectedCountrySlug === c.slug;
                      return (
                        <button
                          key={c.slug}
                          type="button"
                          onClick={() => handleSelectCountry(c.slug)}
                          data-testid={`verify-country-${c.slug}`}
                          className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#0057D9] hover:shadow-md ${
                            isSel
                              ? "border-[#0057D9] bg-[#EFF6FF] ring-2 ring-[#0057D9]/20"
                              : "border-[#E2E8F0] bg-white"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <CountryFlag slug={c.slug} className="h-7 w-10 shrink-0" />
                            <div className="min-w-0">
                              <div className="truncate text-sm font-extrabold text-[#062B5B] group-hover:text-[#0057D9]">
                                {localizeField(c.name, locale)}
                              </div>
                              <div className="text-[11px] font-medium text-[#64748B]">
                                {c.serviceCount}{" "}
                                {locale === "bn" ? "টি সেবা উপলব্ধ" : "verification options"}
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0057D9]" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {step === 2 && selectedCountryMeta && (
              <motion.div
                key="step-2"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CountryFlag slug={selectedCountryMeta.slug} className="h-8 w-12" />
                    <div>
                      <span className="text-xs font-bold uppercase text-[#0057D9]">
                        {localizeField(selectedCountryMeta.name, locale)}
                      </span>
                      <h2 className="text-xl font-extrabold text-[#062B5B] sm:text-2xl">
                        {locale === "bn"
                          ? "ধাপ ২: যাচাই সেবা নির্বাচন করুন"
                          : "Step 2: Select Applicable Service"}
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{locale === "bn" ? "দেশ পরিবর্তন করুন" : "Change Country"}</span>
                  </button>
                </div>

                {applicableServices.length === 0 ? (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-6 text-center text-sm text-[#64748B]">
                    {locale === "bn"
                      ? "এই দেশের জন্য এখনো কোনো পোর্টাল কনফিগার করা হয়নি। সহায়তার জন্য হোয়াটসঅ্যাপে যোগাযোগ করুন।"
                      : "No online portals are currently configured for this country. Contact our desk on WhatsApp."}
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {applicableServices.map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => handleSelectService(svc)}
                        data-testid={`verify-service-${svc.serviceType}`}
                        className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#0057D9] hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant={svc.kind === "portal" ? "blue" : "navy"}>
                              {svc.kind === "portal"
                                ? locale === "bn"
                                  ? "অফিশিয়াল যাচাই পোর্টাল"
                                  : "Official Check"
                                : locale === "bn"
                                  ? "ভিসার শর্ত ও গাইড"
                                  : "Requirements Guide"}
                            </Badge>
                            {svc.portalUrl && (
                              <ExternalLink className="h-3.5 w-3.5 text-[#64748B]" />
                            )}
                          </div>
                          <h3 className="mt-3 text-base font-extrabold text-[#062B5B] group-hover:text-[#0057D9]">
                            {localizeField(svc.title, locale)}
                          </h3>
                          {svc.visaCategory && localizeField(svc.visaCategory, locale) && (
                            <div className="mt-1 text-xs font-semibold text-[#0057D9]">
                              {localizeField(svc.visaCategory, locale)}
                            </div>
                          )}
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                            {localizeField(svc.description, locale)}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#0057D9]">
                          <span>
                            {locale === "bn"
                              ? "কাগজপত্র ও নির্দেশনা দেখুন"
                              : "View Requirements & Instructions"}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && activeService && (
              <motion.div
                key="step-3"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
                data-testid="verify-requirements-view"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                  <div className="flex items-start gap-3.5">
                    <CountryFlag
                      slug={selectedCountrySlug || activeService.countrySlug}
                      className="mt-1 h-8 w-12 shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase text-[#0057D9]">
                          {localizeField(
                            selectedCountryMeta?.name || activeService.countryName,
                            locale
                          )}
                        </span>
                        {activeService.visaCategory && localizeField(activeService.visaCategory, locale) && (
                          <Badge variant="blue">
                            {localizeField(activeService.visaCategory, locale)}
                          </Badge>
                        )}
                      </div>
                      <h2 className="mt-1 text-xl font-extrabold text-[#062B5B] sm:text-2xl">
                        {localizeField(activeService.title, locale)}
                      </h2>
                      <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                        {localizeField(activeService.description, locale)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>{locale === "bn" ? "সেবা পরিবর্তন" : "Change Service"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
                    >
                      <Globe2 className="h-3.5 w-3.5" />
                      <span>{locale === "bn" ? "দেশ পরিবর্তন" : "Change Country"}</span>
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {activeService.requiredInfo && localizeField(activeService.requiredInfo, locale) && (
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#0057D9]">
                        {locale === "bn" ? "যাচাইয়ের জন্য প্রয়োজনীয় তথ্য" : "Verification Inputs Needed"}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[#0F172A]">
                        {localizeField(activeService.requiredInfo, locale)}
                      </div>
                    </div>
                  )}

                  {activeService.passportRequirements && localizeField(activeService.passportRequirements, locale) && (
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#0057D9]">
                        {locale === "bn" ? "পাসপোর্ট শর্তাবলী" : "Passport Requirements"}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[#0F172A]">
                        {localizeField(activeService.passportRequirements, locale)}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0057D9]">
                      {locale === "bn" ? "অফিশিয়াল সূত্র ও তারিখ" : "Official Source & Verified Date"}
                    </div>
                    <div className="mt-1 break-words text-xs font-semibold text-[#0F172A]">
                      {activeService.sourceReference || activeService.portalUrl || "Official Authority"}
                    </div>
                    {activeService.lastVerifiedDate && (
                      <div className="mt-1 text-[11px] text-[#64748B]">
                        {locale === "bn" ? "সর্বশেষ যাচাই:" : "Last Verified:"}{" "}
                        {formatDate(activeService.lastVerifiedDate, locale)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-5">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccordion((prev) => (prev === "docs" ? "both" : "docs"))
                      }
                      className="flex w-full items-center justify-between text-left"
                    >
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#062B5B]">
                        {locale === "bn" ? "প্রয়োজনীয় কাগজপত্রের তালিকা" : "Required Documents Checklist"}
                      </h3>
                      <ChevronDown className="h-4 w-4 text-[#0057D9] lg:hidden" />
                    </button>
                    <ul
                      className={`mt-4 space-y-2.5 text-xs sm:text-sm ${
                        openAccordion === "steps" ? "hidden lg:block" : "block"
                      }`}
                    >
                      {(activeService.requiredDocuments.length > 0
                        ? activeService.requiredDocuments
                        : [
                            locale === "bn"
                              ? "বৈধ পাসপোর্ট ও রেফারেন্স নম্বর"
                              : "Valid Passport and Reference Number",
                          ]
                      ).map((doc, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-[#0F172A]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0057D9]" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccordion((prev) => (prev === "steps" ? "both" : "steps"))
                      }
                      className="flex w-full items-center justify-between text-left"
                    >
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#062B5B]">
                        {locale === "bn" ? "ধাপে ধাপে যাচাই নির্দেশনা" : "Step-by-Step Verification Instructions"}
                      </h3>
                      <ChevronDown className="h-4 w-4 text-[#0057D9] lg:hidden" />
                    </button>
                    <ol
                      className={`mt-4 space-y-3 text-xs sm:text-sm ${
                        openAccordion === "docs" ? "hidden lg:block" : "block"
                      }`}
                    >
                      {activeService.instructionSteps.map((st, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-[#0F172A]">
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0057D9] text-[11px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{st}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E2E8F0] px-4 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{locale === "bn" ? "পূর্ববর্তী ধাপ" : "Back to Services"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    data-testid="verify-proceed-step4"
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0057D9] px-6 text-sm font-extrabold text-white shadow-sm hover:bg-[#062B5B]"
                  >
                    <span>{locale === "bn" ? "ধাপ ৪: এখনই যাচাই করুন" : "Proceed to Verify Now"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && activeService && (
              <motion.div
                key="step-4"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="space-y-6 text-center"
                data-testid="verify-launch-step4"
              >
                <div className="mx-auto flex max-w-2xl flex-col items-center">
                  <CountryFlag slug={selectedCountrySlug || activeService.countrySlug} className="h-10 w-14" />
                  <h2 className="mt-4 text-2xl font-extrabold text-[#062B5B]">
                    {localizeField(activeService.title, locale)}
                  </h2>
                  <p className="mt-2 text-sm text-[#64748B]">
                    {locale === "bn"
                      ? "অফিশিয়াল পোর্টালটি একটি নতুন নিরাপদ ব্রাউজার ট্যাবে খুলবে। নিচের অনুমোদিত লিংক থেকে সরাসরি যাচাই করুন।"
                      : "The official government or authorized authority portal will open safely in a new tab."}
                  </p>

                  {activeService.portalUrl ? (
                    <div className="mt-5 w-full rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-5">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
                        {locale === "bn" ? "অফিশিয়াল গন্তব্য পোর্টাল" : "Verified Official Destination"}
                      </div>
                      <div className="mt-1 break-all font-mono text-xs text-[#062B5B]">
                        {activeService.portalUrl}
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                        <a
                          href={activeService.portalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="verify-open-official-portal"
                          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0057D9] px-7 text-sm font-extrabold text-white shadow-md hover:bg-[#062B5B]"
                        >
                          <span>
                            {locale === "bn" ? "অফিশিয়াল পোর্টাল খুলুন" : "Open Official Portal"}
                          </span>
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <a
                          href={buildWhatsAppUrl(
                            whatsappNumber,
                            `Assalamu Alaikum, I need guidance verifying: ${localizeField(activeService.title, locale)}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#15803D] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#166534]"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>
                            {locale === "bn" ? "হোয়াটসঅ্যাপ সহায়তা" : "WhatsApp Assistance"}
                          </span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
                      <p>
                        {locale === "bn"
                          ? "এই নির্দিষ্ট নির্দেশিকার জন্য কোনো সরাসরি সরকারি অনলাইন চেকার নির্ধারিত নেই। অনুগ্রহ করে আমাদের অফিসে বা হোয়াটসঅ্যাপে যোগাযোগ করুন।"
                          : "No direct public portal URL is assigned to this informational guide. Please contact our support team on WhatsApp."}
                      </p>
                      <a
                        href={buildWhatsAppUrl(
                          whatsappNumber,
                          `Assalamu Alaikum, I need verification guidance for ${localizeField(activeService.title, locale)}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2.5 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{locale === "bn" ? "হোয়াটসঅ্যাপ সহায়তা" : "WhatsApp Assistance"}</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[#E2E8F0] pt-5">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-4 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{locale === "bn" ? "কাগজপত্র আবার দেখুন" : "Back to Requirements"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-4 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
                  >
                    <span>{locale === "bn" ? "সেবা পরিবর্তন করুন" : "Change Service"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetFlow}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-4 text-xs font-bold text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#062B5B]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{locale === "bn" ? "দেশ পরিবর্তন করুন" : "Change Country"}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Complete Searchable Official Portal Directory */}
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "all", label: locale === "bn" ? "সকল পোর্টাল" : "All Verification Portals" },
              { key: "visa", label: locale === "bn" ? "দেশভিত্তিক ভিসা চেক" : "Country Visa Checks" },
              { key: "document", label: locale === "bn" ? "ডকুমেন্ট ও মেডিকেল" : "Document & Medical Checks" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setDirectoryFilter(t.key as "all" | "visa" | "document")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  directoryFilter === t.key
                    ? "bg-[#0057D9] text-white"
                    : "bg-[#EFF6FF] text-[#062B5B] hover:bg-[#DBEAFE]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
            <Input
              value={directorySearch}
              onChange={(e) => setDirectorySearch(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "পোর্টাল বা দেশ খুঁজুন..."
                  : "Filter portal directory (e.g. Maldives, GAMCA)..."
              }
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredDirectory.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <CountryFlag
                      slug={item.countrySlug === "global" ? "bangladesh" : item.countrySlug}
                      className="h-6 w-9 shrink-0"
                    />
                    <div>
                      <span className="text-xs font-bold uppercase text-[#0057D9]">
                        {localizeField(item.countryName, locale)}
                      </span>
                      <h3 className="text-base font-bold text-[#062B5B]">
                        {localizeField(item.serviceName, locale)}
                      </h3>
                    </div>
                  </div>
                  <Badge variant={item.category === "visa" ? "blue" : "navy"}>
                    {item.category === "visa"
                      ? locale === "bn"
                        ? "ভিসা চেক"
                        : "Visa"
                      : locale === "bn"
                        ? "ডকুমেন্ট"
                        : "Document"}
                  </Badge>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
                  {localizeField(item.description, locale)}
                </p>

                <div className="mt-4 space-y-2 rounded-xl bg-[#EFF6FF]/60 p-3.5 text-xs">
                  <div>
                    <strong className="text-[#062B5B]">
                      {locale === "bn" ? "প্রয়োজনীয় তথ্য:" : "Required Info:"}
                    </strong>{" "}
                    <span className="text-[#0F172A]">{localizeField(item.requiredInfo, locale)}</span>
                  </div>
                  <div>
                    <strong className="text-[#062B5B]">
                      {locale === "bn" ? "নির্দেশনা:" : "Instructions:"}
                    </strong>{" "}
                    <span className="text-[#64748B]">{localizeField(item.instructions, locale)}</span>
                  </div>
                  {item.lastVerifiedDate && (
                    <div className="text-[11px] text-[#64748B]">
                      {locale === "bn" ? "সর্বশেষ যাচাই:" : "Last Verified:"}{" "}
                      {formatDate(item.lastVerifiedDate, locale)}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <a
                  href={item.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0057D9] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#062B5B]"
                >
                  <span>
                    {locale === "bn" ? "অফিশিয়াল পোর্টাল খুলুন" : "Verify on Official Portal"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountrySlug(
                      item.countrySlug === "global" ? "bangladesh" : item.countrySlug
                    );
                    setSelectedServiceId(item._id);
                    setStep(3);
                    if (typeof window !== "undefined") {
                      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
                    }
                  }}
                  title={locale === "bn" ? "নির্দেশনা ও কাগজপত্র দেখুন" : "View Step-by-Step Guide"}
                  className="inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
                >
                  <FileCheck2 className="h-4 w-4 text-[#0057D9]" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden">
          <ShieldCheck className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
