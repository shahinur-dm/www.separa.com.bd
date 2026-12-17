"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle, Upload, Lock } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import type { AppLocale } from "@/lib/utils";

export function JobApplicationForm({
  locale,
  jobId = "",
  jobTitle,
  countrySlug,
  sourcePage,
}: {
  locale: AppLocale;
  jobId?: string;
  jobTitle: string;
  countrySlug: string;
  sourcePage: string;
}) {
  const [applicantName, setApplicantName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [experienceSummary, setExperienceSummary] = useState("");
  const [message, setMessage] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append("jobId", jobId);
      fd.append("jobTitle", jobTitle);
      fd.append("countrySlug", countrySlug);
      fd.append("applicantName", applicantName);
      fd.append("mobile", mobile);
      fd.append("email", email);
      fd.append("experienceSummary", experienceSummary);
      fd.append("message", message);
      fd.append("consentGiven", "true");
      fd.append("sourcePage", sourcePage);
      if (cvFile) fd.append("cvFile", cvFile);

      const res = await fetch("/api/public/job-applications", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit application");
      } else {
        setRefNumber(data.referenceNumber);
      }
    } catch {
      setError("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (refNumber) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-lg font-bold text-[#0F172A]">
          {locale === "bn" ? "চাকরির আবেদন জমা হয়েছে" : "Job Application Submitted"}
        </h3>
        <div className="mx-auto mt-3 max-w-xs rounded-xl bg-white px-4 py-2.5 font-mono text-base font-bold text-[#0057D9]">
          {refNumber}
        </div>
        <Button className="mt-4" size="sm" onClick={() => setRefNumber(null)}>
          {locale === "bn" ? "আরেকটি আবেদন করুন" : "Submit Another"}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
          {countrySlug.toUpperCase()} • {locale === "bn" ? "আবেদন ফর্ম" : "Job Application"}
        </span>
        <h3 className="mt-1 text-lg font-bold text-[#062B5B]">{jobTitle}</h3>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "আবেদনকারীর নাম *" : "Applicant Name *"}
          </label>
          <Input required value={applicantName} onChange={(e) => setApplicantName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "মোবাইল নম্বর *" : "Mobile Number *"}
          </label>
          <Input required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+8801..." />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (Optional)"}
          </label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "সংশ্লিষ্ট অভিজ্ঞতা" : "Relevant Experience"}
          </label>
          <Input value={experienceSummary} onChange={(e) => setExperienceSummary(e.target.value)} placeholder="e.g. 3 years in hospitality" />
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-[#BFDBFE] bg-[#EFF6FF]/40 p-3.5">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#062B5B]">
          <Upload className="h-4 w-4 text-[#0057D9]" />
          <span>{locale === "bn" ? "সিভি আপলোড (ঐচ্ছিক, PDF/JPG/PNG)" : "Optional CV Upload (Encrypted Private Storage, PDF/JPG/PNG)"}</span>
          <Lock className="ml-auto h-3.5 w-3.5 text-[#64748B]" />
        </label>
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => setCvFile(e.target.files?.[0] || null)}
          className="mt-2 block w-full text-xs text-[#64748B]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">
          {locale === "bn" ? "অতিরিক্ত বার্তা" : "Additional Message"}
        </label>
        <Textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} />
      </div>

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting
          ? locale === "bn"
            ? "জমা হচ্ছে..."
            : "Submitting..."
          : locale === "bn"
            ? "আবেদন জমা দিন"
            : "Submit Application"}
      </Button>
    </form>
  );
}
