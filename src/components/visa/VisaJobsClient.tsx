"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Phone,
  MessageCircle,
  MapPin,
  ArrowRight,
  CheckCircle2,
  FileText,
  Globe2,
  RotateCcw,
} from "lucide-react";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { buildWhatsAppUrl, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";
import { JobApplicationForm } from "./JobApplicationForm";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { CountryFlag } from "@/components/shared/CountryFlag";

interface CountryDTO {
  _id: string;
  slug: string;
  name: LocalizedText;
  flagEmoji: string;
  isJobTabVisible: boolean;
}

interface VisaInfoDTO {
  _id: string;
  countrySlug: string;
  title: LocalizedText;
  visaType: LocalizedText;
  processingTime: LocalizedText;
  validity: LocalizedText;
  requiredDocuments: { en: string[]; bn: string[] };
  description: LocalizedText;
}

export interface JobDTO {
  _id: string;
  slug: string;
  countrySlug: string;
  countryName: LocalizedText;
  flagEmoji: string;
  title: LocalizedText;
  employerName: LocalizedText;
  employerApproved: boolean;
  dutyDetails: LocalizedText;
  workingHours: LocalizedText;
  salaryDisplay: LocalizedText;
  processingCostDisplay: LocalizedText;
  contractDuration: LocalizedText;
  inquiryMode: "apply" | "contact-office";
  isDemo?: boolean;
}

const PAGE_SIZE = 6;

export function VisaJobsClient({
  locale,
  countries,
  visaInfos,
  jobs,
  hotline,
  whatsappNumber,
  initialCountry = "all",
  initialPosition = "",
  initialVisaCategory = "",
}: {
  locale: AppLocale;
  countries: CountryDTO[];
  visaInfos: VisaInfoDTO[];
  jobs: JobDTO[];
  hotline: string;
  whatsappNumber: string;
  initialCountry?: string;
  initialPosition?: string;
  initialVisaCategory?: string;
}) {
  const jobTabs = useMemo(() => countries.filter((c) => c.isJobTabVisible), [countries]);
  const [selectedCountry, setSelectedCountry] = useState<string>(initialCountry || "all");
  const [searchQuery, setSearchQuery] = useState(initialPosition);
  const [countrySearch, setCountrySearch] = useState("");
  const [visaCatFilter, setVisaCatFilter] = useState(initialVisaCategory);
  const [page, setPage] = useState(1);
  const [applyJob, setApplyJob] = useState<JobDTO | null>(null);

  useEffect(() => {
    setSelectedCountry(initialCountry || "all");
    setSearchQuery(initialPosition || "");
    setVisaCatFilter(initialVisaCategory || "");
    setPage(1);
  }, [initialCountry, initialPosition, initialVisaCategory]);

  const visibleCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return jobTabs;
    return jobTabs.filter(
      (c) =>
        c.name.en.toLowerCase().includes(q) ||
        (c.name.bn && c.name.bn.toLowerCase().includes(q)) ||
        c.slug.toLowerCase().includes(q)
    );
  }, [jobTabs, countrySearch]);

  const jobCountByCountry = useMemo(() => {
    const map: Record<string, number> = {};
    for (const j of jobs) {
      map[j.countrySlug] = (map[j.countrySlug] || 0) + 1;
    }
    return map;
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((j) => {
      const matchesCountry = selectedCountry === "all" || j.countrySlug === selectedCountry;
      if (!matchesCountry) return false;
      if (!q) return true;
      const title = `${j.title.en} ${j.title.bn || ""} ${j.dutyDetails.en} ${j.countryName.en}`.toLowerCase();
      return title.includes(q);
    });
  }, [jobs, selectedCountry, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const pagedJobs = filteredJobs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const countryVisas = useMemo(() => {
    return visaInfos.filter((v) => {
      if (selectedCountry !== "all" && v.countrySlug !== selectedCountry) return false;
      if (visaCatFilter) {
        const typeStr = `${v.visaType?.en || ""} ${v.visaType?.bn || ""}`.toLowerCase();
        if (!typeStr.includes(visaCatFilter.toLowerCase())) return false;
      }
      return true;
    });
  }, [visaInfos, selectedCountry, visaCatFilter]);

  const hasFilters = Boolean(selectedCountry !== "all" || searchQuery || visaCatFilter || countrySearch);

  return (
    <div className="space-y-10">
      {/* Screenshot 08 Inspired Country Flag Discovery Grid */}
      <ScrollReveal>
        <div className="rounded-3xl border border-[#E2E8F0] bg-[#EFF6FF]/45 p-5 sm:p-7">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0057D9]">
                <Globe2 className="h-4 w-4" />
                <span>{locale === "bn" ? "দেশভিত্তিক নিয়োগ ডিরেক্টরি" : "Country-Based Recruitment Directory"}</span>
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B]">
                {locale === "bn" ? "গন্তব্য দেশ নির্বাচন করুন" : "Select Destination Country"}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                <Input
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder={locale === "bn" ? "দেশ খুঁজুন..." : "Search country..."}
                  aria-label={locale === "bn" ? "দেশ খুঁজুন" : "Search country"}
                  className="bg-white pl-10"
                />
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountry("all");
                    setSearchQuery("");
                    setVisaCatFilter("");
                    setCountrySearch("");
                    setPage(1);
                  }}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-xs font-bold text-[#0057D9] hover:bg-[#EFF6FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{locale === "bn" ? "রিসেট" : "Clear"}</span>
                </button>
              )}
            </div>
          </div>

          <div
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
            role="tablist"
            aria-label="Country Job Filter Cards"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCountry === "all"}
              onClick={() => {
                setSelectedCountry("all");
                setPage(1);
              }}
              className={`flex flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all ${
                selectedCountry === "all"
                  ? "border-[#0057D9] bg-[#0057D9] text-white shadow-md"
                  : "border-[#E2E8F0] bg-white text-[#062B5B] hover:border-[#2563EB] hover:shadow-xs"
              }`}
            >
              <span className="text-2xl" aria-hidden="true">🌍</span>
              <div className="mt-3">
                <div className="text-sm font-extrabold">
                  {locale === "bn" ? "সকল দেশ" : "All Countries"}
                </div>
                <div
                  className={`mt-0.5 text-xs font-semibold ${
                    selectedCountry === "all" ? "text-blue-100" : "text-[#64748B]"
                  }`}
                >
                  {jobs.length} {locale === "bn" ? "টি পদ" : "Openings"}
                </div>
              </div>
            </button>

            {visibleCountries.map((c) => {
              const isSelected = selectedCountry === c.slug;
              const count = jobCountByCountry[c.slug] || 0;
              return (
                <button
                  key={c._id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedCountry(c.slug);
                    setPage(1);
                  }}
                  className={`flex flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-[#0057D9] bg-[#0057D9] text-white shadow-md"
                      : "border-[#E2E8F0] bg-white text-[#062B5B] hover:border-[#2563EB] hover:shadow-xs"
                  }`}
                >
                  <span className="inline-flex" aria-hidden="true">
                    <CountryFlag slug={c.slug} />
                  </span>
                  <div className="mt-3">
                    <div className="text-sm font-extrabold">{localizeField(c.name, locale)}</div>
                    <div
                      className={`mt-0.5 text-xs font-semibold ${
                        isSelected ? "text-blue-100" : "text-[#64748B]"
                      }`}
                    >
                      {count} {locale === "bn" ? "টি চাকরি" : count === 1 ? "Position" : "Positions"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* Active Job Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-extrabold text-[#062B5B]">
            {locale === "bn" ? "উপলব্ধ চাকরির তালিকা" : "Available Overseas Positions"}
          </h3>
          <p className="text-xs text-[#64748B]">
            {locale === "bn"
              ? `মোট ${filteredJobs.length}টি তালিকাভুক্ত সুযোগ`
              : `Showing ${filteredJobs.length} verified recruitment listing(s)`}
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
          <Input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder={locale === "bn" ? "চাকরির পদ বা দায়িত্ব খুঁজুন..." : "Filter by job position or duty..."}
            aria-label={locale === "bn" ? "চাকরির পদ খুঁজুন" : "Filter by job position"}
            className="pl-10"
          />
        </div>
      </div>

      {/* Desktop Country-Wise Job Table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#062B5B] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-4">Job Position</th>
              <th className="px-5 py-4">Duty Details</th>
              <th className="px-5 py-4">Monthly Salary</th>
              <th className="px-5 py-4">Processing Cost</th>
              <th className="px-5 py-4 text-right">Inquiry Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {pagedJobs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-[#64748B]">
                  {locale === "bn"
                    ? "এই ফিল্টারে বর্তমানে কোনো তালিকাভুক্ত চাকরি নেই।"
                    : "No job listings match your selected filter."}
                </td>
              </tr>
            ) : (
              pagedJobs.map((job) => {
                const jobTitle = localizeField(job.title, locale);
                const countryTitle = localizeField(job.countryName, locale);
                const waUrl = buildWhatsAppUrl(
                  whatsappNumber,
                  `Assalamu Alaikum, I am interested in overseas job: ${jobTitle} (${countryTitle}).`
                );

                return (
                  <tr key={job._id} className="hover:bg-[#EFF6FF]/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <CountryFlag slug={job.countrySlug} className="h-5 w-7 shrink-0" />
                        <div>
                          <Link
                            href={`/${locale}/visa/jobs/${job.slug}`}
                            className="font-bold text-[#062B5B] hover:text-[#0057D9] hover:underline"
                          >
                            {jobTitle}
                          </Link>
                          <div className="text-xs text-[#64748B]">
                            {countryTitle} {job.employerApproved && `• ${localizeField(job.employerName, locale)}`}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#0F172A]">{localizeField(job.dutyDetails, locale)}</td>
                    <td className="px-5 py-4 font-semibold text-[#062B5B]">
                      {localizeField(job.salaryDisplay, locale)}
                    </td>
                    <td className="px-5 py-4 text-[#0F172A]">
                      {localizeField(job.processingCostDisplay, locale)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        {job.inquiryMode === "contact-office" ? (
                          <>
                            <a
                              href={`tel:${hotline.replace(/[^\d+]/g, "")}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0057D9] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#062B5B]"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              <span>{locale === "bn" ? "অফিসে কল" : "Call Office"}</span>
                            </a>
                            <Link
                              href={`/${locale}/contact`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:bg-[#EFF6FF]"
                            >
                              <MapPin className="h-3.5 w-3.5" />
                              <span>{locale === "bn" ? "অফিস ভিজিট" : "Visit Office"}</span>
                            </Link>
                          </>
                        ) : (
                          <>
                            <Button size="sm" onClick={() => setApplyJob(job)} className="h-8 px-3 text-xs">
                              {locale === "bn" ? "আবেদন" : "Apply Now"}
                            </Button>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#15803D] px-3 text-xs font-bold text-white hover:bg-[#166534]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>WhatsApp</span>
                            </a>
                          </>
                        )}
                        <Link
                          href={`/${locale}/visa/jobs/${job.slug}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 text-xs font-semibold text-[#0057D9] hover:bg-[#EFF6FF]"
                        >
                          <span>{locale === "bn" ? "বিস্তারিত" : "Details"}</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Job Cards */}
      <div className="space-y-4 md:hidden">
        {pagedJobs.map((job) => {
          const jobTitle = localizeField(job.title, locale);
          const countryTitle = localizeField(job.countryName, locale);
          return (
            <div key={job._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-[#0057D9]">
                    {job.flagEmoji} {countryTitle}
                  </span>
                  <h3 className="text-lg font-bold text-[#062B5B]">{jobTitle}</h3>
                </div>
                {job.isDemo && <Badge variant="warning">Sample</Badge>}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#EFF6FF]/60 p-3 text-xs">
                <div>
                  <span className="text-[#64748B]">Duty:</span>{" "}
                  <strong className="text-[#0F172A]">{localizeField(job.dutyDetails, locale)}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Salary:</span>{" "}
                  <strong className="text-[#0057D9]">{localizeField(job.salaryDisplay, locale)}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-[#64748B]">Processing:</span>{" "}
                  <strong>{localizeField(job.processingCostDisplay, locale)}</strong>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setApplyJob(job)}>
                  {locale === "bn" ? "আবেদন করুন" : "Apply Now"}
                </Button>
                <a
                  href={buildWhatsAppUrl(whatsappNumber, `Inquiry for ${jobTitle} (${countryTitle})`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#15803D] px-3 text-xs font-bold text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
                <Link
                  href={`/${locale}/visa/jobs/${job.slug}`}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 text-xs font-semibold text-[#0057D9]"
                >
                  <span>{locale === "bn" ? "বিস্তারিত" : "View Details"}</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            {locale === "bn" ? "পূর্ববর্তী" : "Previous"}
          </Button>
          <span className="text-xs font-semibold text-[#64748B]">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            {locale === "bn" ? "পরবর্তী" : "Next"}
          </Button>
        </div>
      )}

      {/* Country Visa Information Guide */}
      {countryVisas.length > 0 && (
        <ScrollReveal>
          <div className="pt-4">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-[#062B5B]">
              <FileText className="h-5 w-5 text-[#0057D9]" />
              <span>
                {locale === "bn" ? "ভিসা ও প্রয়োজনীয় ডকুমেন্ট তথ্য" : "Visa Information & Documentation Guide"}
              </span>
            </h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {countryVisas.map((v) => {
                const docs =
                  locale === "bn" && v.requiredDocuments?.bn?.length
                    ? v.requiredDocuments.bn
                    : v.requiredDocuments?.en || [];
                return (
                  <div key={v._id} className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-5">
                    <Badge variant="blue">{v.countrySlug.toUpperCase()}</Badge>
                    <h3 className="mt-2 font-bold text-[#062B5B]">{localizeField(v.title, locale)}</h3>
                    <p className="mt-1 text-xs text-[#64748B]">{localizeField(v.description, locale)}</p>
                    <div className="mt-3 space-y-1 text-xs">
                      <div>
                        <strong>Type:</strong> {localizeField(v.visaType, locale)}
                      </div>
                      <div>
                        <strong>Processing:</strong> {localizeField(v.processingTime, locale)}
                      </div>
                    </div>
                    <ul className="mt-3 space-y-1 text-xs text-[#0F172A]">
                      {docs.slice(0, 4).map((d, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0057D9]" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Quick Apply Modal */}
      {applyJob && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#062B5B]/60 p-4 backdrop-blur-xs"
        >
          <div className="relative my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setApplyJob(null)}
              className="absolute right-4 top-4 rounded-lg px-2 py-1 text-sm font-bold text-[#64748B] hover:bg-[#EFF6FF]"
            >
              ✕
            </button>
            <JobApplicationForm
              locale={locale}
              jobId={applyJob._id}
              jobTitle={localizeField(applyJob.title, locale)}
              countrySlug={applyJob.countrySlug}
              sourcePage={`/${locale}/visa`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
