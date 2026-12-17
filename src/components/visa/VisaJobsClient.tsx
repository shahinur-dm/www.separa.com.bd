"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Phone, MessageCircle, MapPin, ArrowRight, CheckCircle2, FileText } from "lucide-react";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { buildWhatsAppUrl, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";
import { JobApplicationForm } from "./JobApplicationForm";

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
}: {
  locale: AppLocale;
  countries: CountryDTO[];
  visaInfos: VisaInfoDTO[];
  jobs: JobDTO[];
  hotline: string;
  whatsappNumber: string;
}) {
  const jobTabs = countries.filter((c) => c.isJobTabVisible);
  const [selectedCountry, setSelectedCountry] = useState<string>(jobTabs[0]?.slug || "all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [applyJob, setApplyJob] = useState<JobDTO | null>(null);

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

  const countryVisas = visaInfos.filter((v) =>
    selectedCountry === "all" ? true : v.countrySlug === selectedCountry
  );

  return (
    <div className="space-y-8">
      {/* Country Tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Country Job Tabs">
          <button
            type="button"
            onClick={() => {
              setSelectedCountry("all");
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              selectedCountry === "all"
                ? "bg-[#0057D9] text-white"
                : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB]"
            }`}
          >
            {locale === "bn" ? "সকল দেশ" : "All Countries"}
          </button>
          {jobTabs.map((c) => (
            <button
              key={c._id}
              type="button"
              role="tab"
              aria-selected={selectedCountry === c.slug}
              onClick={() => {
                setSelectedCountry(c.slug);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
                selectedCountry === c.slug
                  ? "bg-[#0057D9] text-white shadow-sm"
                  : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB]"
              }`}
            >
              <span>{c.flagEmoji}</span>
              <span>{localizeField(c.name, locale)}</span>
            </button>
          ))}
        </div>

        {/* Job Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
          <Input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder={locale === "bn" ? "চাকরির পদ খুঁজুন..." : "Search job position..."}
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
                    ? "এই দেশে বর্তমানে কোনো তালিকাভুক্ত চাকরি নেই।"
                    : "No job listings match your filter."}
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
                        <span className="text-lg">{job.flagEmoji}</span>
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
