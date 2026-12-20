import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { getSiteShellData, getVisaRecruitmentData } from "@/lib/public-data";
import type { AppLocale } from "@/lib/utils";
import { VerificationHubClient } from "@/components/visa/VerificationHubClient";

export const dynamic = "force-dynamic";

export default async function VerificationHubPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ country?: string; service?: string; step?: string; category?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell] = await Promise.all([getVisaRecruitmentData(), getSiteShellData()]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";

  return (
    <div className="bg-[#EFF6FF]/40 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4">
        <Link
          href={`/${appLocale}/visa`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "ভিসা ও চাকরি পেজে ফিরুন" : "Back to Visa & Jobs"}</span>
        </Link>

        <div className="mt-4 mb-6">
          <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0057D9]">
            {appLocale === "bn" ? "৪-ধাপে ভিসা ও ডকুমেন্ট যাচাই" : "4-Step Official Verification Guide"}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#062B5B] sm:text-4xl">
            {appLocale === "bn"
              ? "অনলাইন ভিসা ও ডকুমেন্ট যাচাই কেন্দ্র"
              : "Country-Wise Visa & Document Verification Hub"}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "দেশ নির্বাচন করুন, সেবা বেছে নিন, প্রয়োজনীয় কাগজপত্র দেখুন এবং সরাসরি অনুমোদিত সরকারি পোর্টালে যাচাই করুন।"
              : "Select your destination country, pick a verification service, review document requirements, and launch the verified official portal safely in a new tab."}
          </p>
        </div>

        <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#BFDBFE] bg-white p-4 text-xs text-[#062B5B]">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0057D9]" />
          <p>
            {appLocale === "bn"
              ? "নিরাপত্তার স্বার্থে আমাদের সাইটে আপনার পাসপোর্ট নম্বর জমা নেওয়ার প্রয়োজন নেই। প্রতিটি বাটন আপনাকে সরাসরি সংশ্লিষ্ট সরকারি বা অফিশিয়াল পোর্টালে নিয়ে যাবে।"
              : "For your privacy, we do not collect or store your passport numbers here. Clicking Verify Now opens the verified official government or authorized authority portal directly in a new tab."}
          </p>
        </div>

        <VerificationHubClient
          links={data.verifications || []}
          countries={data.countries || []}
          visaInfos={data.visaInfos || []}
          whatsappNumber={whatsappNumber}
          locale={appLocale}
          initialCountry={sp.country || ""}
          initialService={sp.service || ""}
          initialStep={sp.step || ""}
        />
      </div>
    </div>
  );
}
