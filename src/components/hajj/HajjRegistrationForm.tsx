"use client";

import { useState } from "react";
import { ShieldAlert, Lock, CheckCircle2, AlertCircle, Upload } from "lucide-react";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type { AppLocale } from "@/lib/utils";

export function HajjRegistrationForm({
  locale,
  packages,
}: {
  locale: AppLocale;
  packages: Array<{ _id: string; slug: string; title: { en: string; bn?: string } }>;
}) {
  const [stepStage, setStepStage] = useState("pre-registration");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [nidNumber, setNidNumber] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [district, setDistrict] = useState("");
  const [packageSlug, setPackageSlug] = useState(packages[0]?.slug || "");
  const [notes, setNotes] = useState("");
  const [nidFile, setNidFile] = useState<File | null>(null);
  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ referenceNumber: string; disclaimer: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!consentGiven) {
      setError(
        locale === "bn"
          ? "এনআইডি বা পাসপোর্ট জমা দেওয়ার আগে সম্মতি চেকবক্সে টিক দিন।"
          : "Please check the explicit privacy consent box before submitting."
      );
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("stepStage", stepStage);
      fd.append("fullName", fullName);
      fd.append("phone", phone);
      fd.append("email", email);
      fd.append("nidNumber", nidNumber);
      fd.append("passportNumber", passportNumber);
      fd.append("district", district);
      fd.append("packageSlug", packageSlug);
      fd.append("notes", notes);
      fd.append("consentGiven", String(consentGiven));
      fd.append("sourcePage", `/${locale}/hajj/register`);
      if (nidFile) fd.append("nidFile", nidFile);
      if (passportFile) fd.append("passportFile", passportFile);

      const res = await fetch("/api/public/hajj-registrations", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit registration");
      } else {
        setResult({ referenceNumber: data.referenceNumber, disclaimer: data.disclaimer });
      }
    } catch {
      setError("Network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-3 text-xl font-bold text-[#0F172A]">
          {locale === "bn" ? "হজ নিবন্ধন আবেদন গৃহীত হয়েছে" : "Hajj Registration Submission Saved"}
        </h3>
        <div className="mx-auto mt-4 max-w-xs rounded-xl bg-white px-4 py-3 font-mono text-lg font-bold text-[#0057D9]">
          {result.referenceNumber}
        </div>
        <p className="mx-auto mt-4 max-w-lg text-xs leading-relaxed text-[#64748B]">
          {result.disclaimer}
        </p>
        <Button className="mt-5" onClick={() => setResult(null)}>
          {locale === "bn" ? "নতুন আবেদন করুন" : "Submit Another Application"}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs text-[#062B5B]">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#0057D9]" />
        <div>
          <p className="font-bold">
            {locale === "bn"
              ? "এনক্রিপ্টেড ডকুমেন্ট সুরক্ষা"
              : "Encrypted Private Document Storage"}
          </p>
          <p className="mt-1 text-[#64748B]">
            {locale === "bn"
              ? "আপনার এনআইডি ও পাসপোর্ট ফাইল এনক্রিপ্টেড প্রাইভেট স্টোরেজে সংরক্ষিত হয় এবং পাবলিক গ্যালারিতে কখনো প্রদর্শিত হয় না।"
              : "Uploaded NID and Passport files are encrypted at rest (AES-256-GCM), separated from public media, and accessible only to authorized agency officers."}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "নিবন্ধন ধাপ *" : "Registration Stage *"}
          </label>
          <Select value={stepStage} onChange={(e) => setStepStage(e.target.value)}>
            <option value="pre-registration">Step 1: Pre-Registration / প্রাক-নিবন্ধন</option>
            <option value="final-registration">Step 2: Final Registration / চূড়ান্ত নিবন্ধন</option>
            <option value="post-registration">Step 3: Post-Registration Training & Visa</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "পছন্দের প্যাকেজ" : "Preferred Hajj Package"}
          </label>
          <Select value={packageSlug} onChange={(e) => setPackageSlug(e.target.value)}>
            {packages.map((p) => (
              <option key={p._id} value={p.slug}>
                {locale === "bn" && p.title.bn ? p.title.bn : p.title.en}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "আবেদনকারীর পূর্ণ নাম *" : "Full Name (as per NID/Passport) *"}
          </label>
          <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "মোবাইল নম্বর *" : "Mobile Number *"}
          </label>
          <Input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+8801..." />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (Optional)"}
          </label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "জেলা" : "District"}
          </label>
          <Input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="e.g. Dhaka" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "এনআইডি নম্বর (ঐচ্ছিক)" : "NID Reference (Optional)"}
          </label>
          <Input value={nidNumber} onChange={(e) => setNidNumber(e.target.value)} placeholder="Last 4 digits stored masked" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "পাসপোর্ট নম্বর (ঐচ্ছিক)" : "Passport Reference (Optional)"}
          </label>
          <Input value={passportNumber} onChange={(e) => setPassportNumber(e.target.value)} placeholder="Last 4 chars stored masked" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-dashed border-[#BFDBFE] bg-[#EFF6FF]/40 p-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#062B5B]">
            <Upload className="h-4 w-4 text-[#0057D9]" />
            <span>{locale === "bn" ? "এনআইডি কপি আপলোড (PDF/JPG/PNG)" : "Upload NID Scan (PDF/JPG/PNG, max 8MB)"}</span>
          </label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setNidFile(e.target.files?.[0] || null)}
            className="mt-2 block w-full text-xs text-[#64748B]"
          />
        </div>
        <div className="rounded-xl border border-dashed border-[#BFDBFE] bg-[#EFF6FF]/40 p-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#062B5B]">
            <Upload className="h-4 w-4 text-[#0057D9]" />
            <span>{locale === "bn" ? "পাসপোর্ট কপি আপলোড (PDF/JPG/PNG)" : "Upload Passport Scan (PDF/JPG/PNG, max 8MB)"}</span>
          </label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setPassportFile(e.target.files?.[0] || null)}
            className="mt-2 block w-full text-xs text-[#64748B]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">
          {locale === "bn" ? "মন্তব্য / অতিরিক্ত তথ্য" : "Notes"}
        </label>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
      </div>

      <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
        <input
          type="checkbox"
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0057D9]"
        />
        <span>
          <ShieldAlert className="mr-1 inline h-3.5 w-3.5 text-amber-700" />
          {locale === "bn"
            ? "আমি শুধুমাত্র হজ নিবন্ধন সহায়তার জন্য আমার এনআইডি/পাসপোর্ট এনক্রিপ্টেড সংরক্ষণের সম্মতি দিচ্ছি এবং জানি যে এটি চূড়ান্ত সরকারি নিবন্ধন নয়।"
            : "I explicitly consent to encrypted storage of my uploaded NID/Passport solely for agency Hajj registration assistance, and understand this is an agency intake submission rather than completed government registration."}
        </span>
      </label>

      <Button type="submit" disabled={submitting} size="lg" className="w-full">
        {submitting
          ? locale === "bn"
            ? "সংরক্ষণ করা হচ্ছে..."
            : "Encrypting & Submitting..."
          : locale === "bn"
            ? "এনআইডি / পাসপোর্ট জমা দিন"
            : "Submit NID / Passport"}
      </Button>
    </form>
  );
}
