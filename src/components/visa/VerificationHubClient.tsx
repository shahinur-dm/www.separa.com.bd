"use client";

import { useState, useMemo } from "react";
import { Search, ExternalLink, ShieldCheck, FileCheck2 } from "lucide-react";
import { Badge, Input } from "@/components/ui/primitives";
import { formatDate, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

export interface VerificationLinkDTO {
  _id: string;
  category: "visa" | "document";
  countrySlug: string;
  countryName: LocalizedText;
  flagEmoji: string;
  serviceName: LocalizedText;
  portalUrl: string;
  requiredInfo: LocalizedText;
  instructions: LocalizedText;
  description: LocalizedText;
  lastVerifiedDate?: string | null;
}

export function VerificationHubClient({
  links,
  locale,
}: {
  links: VerificationLinkDTO[];
  locale: AppLocale;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | "visa" | "document">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return links.filter((l) => {
      if (category !== "all" && l.category !== category) return false;
      if (!q) return true;
      const text = `${l.countryName.en} ${l.countryName.bn || ""} ${l.serviceName.en} ${l.serviceName.bn || ""} ${l.description.en}`.toLowerCase();
      return text.includes(q);
    });
  }, [links, query, category]);

  const visaLinks = filtered.filter((l) => l.category === "visa");
  const docLinks = filtered.filter((l) => l.category === "document");

  const renderCard = (item: VerificationLinkDTO) => (
    <div
      key={item._id}
      className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{item.flagEmoji}</span>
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
            {item.category === "visa" ? "Visa Check" : "Document Check"}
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
              {locale === "bn" ? "সর্বশেষ যাচাই:" : "Last Link Check:"} {formatDate(item.lastVerifiedDate, locale)}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5">
        <a
          href={item.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0057D9] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#062B5B]"
        >
          <span>{locale === "bn" ? "অফিশিয়াল পোর্টাল খুলুন" : "Verify on Official Portal"}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );

  return (
    <div className="space-y-10">
      {/* Search & Filter */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: locale === "bn" ? "সকল পোর্টাল" : "All Verification Portals" },
            { key: "visa", label: locale === "bn" ? "ভিসা চেক" : "Country Visa Checks" },
            { key: "document", label: locale === "bn" ? "ডকুমেন্ট ও মেডিকেল" : "Document & Medical Checks" },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setCategory(t.key as "all" | "visa" | "document")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                category === t.key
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "bn"
                ? "দেশ বা পোর্টাল খুঁজুন (যেমন: সৌদি, গামকা)..."
                : "Search country or service (e.g. Saudi, GAMCA)..."
            }
            className="pl-10"
          />
        </div>
      </div>

      {visaLinks.length > 0 && (
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-[#062B5B]">
            <ShieldCheck className="h-5 w-5 text-[#0057D9]" />
            <span>{locale === "bn" ? "দেশভিত্তিক ভিসা যাচাই পোর্টাল" : "Country-Wise Visa Verification Portals"}</span>
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{visaLinks.map(renderCard)}</div>
        </section>
      )}

      {docLinks.length > 0 && (
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-[#062B5B]">
            <FileCheck2 className="h-5 w-5 text-[#0057D9]" />
            <span>
              {locale === "bn"
                ? "ডকুমেন্ট, মেডিকেল ও ক্লিয়ারেন্স যাচাই"
                : "Document, Medical & Clearance Verification"}
            </span>
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{docLinks.map(renderCard)}</div>
        </section>
      )}
    </div>
  );
}
