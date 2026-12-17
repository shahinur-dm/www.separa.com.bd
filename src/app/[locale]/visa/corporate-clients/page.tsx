import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Building2 } from "lucide-react";
import { getVisaRecruitmentData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { EmployerDemandForm } from "@/components/visa/EmployerDemandForm";

export const dynamic = "force-dynamic";

export default async function CorporateClientsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const data = await getVisaRecruitmentData();

  return (
    <div className="bg-[#EFF6FF]/40 py-12">
      <div className="mx-auto max-w-6xl px-4">
        <Link href={`/${appLocale}/visa`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "ভিসা ও চাকরি পেজে ফিরুন" : "Back to Visa & Jobs"}</span>
        </Link>

        <div className="mt-4 mb-10">
          <Badge variant="navy">B2B OVERSEAS RECRUITMENT</Badge>
          <h1 className="mt-2 text-3xl font-extrabold text-[#062B5B] sm:text-4xl">
            {appLocale === "bn"
              ? "গ্লোবাল কর্পোরেট ক্লায়েন্ট ও এমপ্লয়ার ডিমান্ড"
              : "Global Corporate Clients & Employer Demand Portal"}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "মালদ্বীপের রিসোর্ট ও বিদেশি নিয়োগদাতা প্রতিষ্ঠানগুলোর জন্য সরাসরি ১০, ২০, ৫০+ কর্মীর চাহিদাপত্র জমা দেওয়ার সুবিধা।"
              : "Partnering with Maldives resorts and international employers for vetted Bangladeshi workforce deployment. Submit a direct manpower demand below."}
          </p>
        </div>

        {/* Corporate Clients Showcase */}
        <div className="mb-12 grid gap-6 md:grid-cols-2">
          {(data.corporateClients || []).map((c: {
            _id: string;
            companyName: string;
            country: { en: string; bn?: string };
            industry: { en: string; bn?: string };
            profile: { en: string; bn?: string };
            deploymentSummary: { en: string; bn?: string };
            images: string[];
            isDemo?: boolean;
          }) => (
            <div key={c._id} className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
              <div className="relative h-48 overflow-hidden bg-[#062B5B]">
                <Image
                  src={c.images?.[0] || "/images/demo/overseas-hospitality.webp"}
                  alt={c.companyName}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0057D9]">
                    <Building2 className="h-4 w-4" />
                    {localizeField(c.country, appLocale)} • {localizeField(c.industry, appLocale)}
                  </span>
                  {c.isDemo && <Badge variant="warning">Demo Profile</Badge>}
                </div>
                <h2 className="mt-2 text-xl font-bold text-[#062B5B]">{c.companyName}</h2>
                <p className="mt-2 text-sm text-[#64748B]">{localizeField(c.profile, appLocale)}</p>
                <p className="mt-3 rounded-xl bg-[#EFF6FF] px-3 py-2 text-xs font-medium text-[#062B5B]">
                  {localizeField(c.deploymentSummary, appLocale)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* B2B Employer Demand Submission Form */}
        <div>
          <h2 className="mb-4 text-2xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? "এমপ্লয়ার ডিমান্ড ফর্ম (১০, ২০, ৫০+ কর্মী)" : "Employer Demand Submission Form"}
          </h2>
          <EmployerDemandForm locale={appLocale} />
        </div>
      </div>
    </div>
  );
}
