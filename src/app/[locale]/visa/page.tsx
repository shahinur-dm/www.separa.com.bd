import Link from "next/link";
import { ShieldCheck, HelpCircle, Award, Building2 } from "lucide-react";
import {
  getPageConfig,
  getSearchCatalogData,
  getSiteShellData,
  getVisaRecruitmentData,
} from "@/lib/public-data";
import type { AppLocale } from "@/lib/utils";
import { VisaJobsClient } from "@/components/visa/VisaJobsClient";
import { PageHeroWithSearch } from "@/components/shared/PageHeroWithSearch";

export const dynamic = "force-dynamic";

export default async function VisaPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ country?: string; position?: string; visaCategory?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell, pageConfig, catalog] = await Promise.all([
    getVisaRecruitmentData(),
    getSiteShellData(),
    getPageConfig("visa"),
    getSearchCatalogData(),
  ]);
  const hotline = shell.settings?.hotline || "+880 1805-051199";
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";

  return (
    <div className="bg-white">
      <PageHeroWithSearch
        locale={appLocale}
        pageConfig={pageConfig}
        activeService="visa"
        catalog={catalog}
        whatsappNumber={whatsappNumber}
        initialSearchValues={{
          country: sp.country || "",
          position: sp.position || "",
          visaCategory: sp.visaCategory || "",
        }}
        extraHeaderSlot={
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href={`/${appLocale}/visa/verification`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/25"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{appLocale === "bn" ? "ভিসা ও ডকুমেন্ট যাচাই" : "Visa & Document Check"}</span>
            </Link>
            <Link
              href={`/${appLocale}/visa/help-desk`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/25"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{appLocale === "bn" ? "যাত্রী হেল্প ডেস্ক" : "Passenger Help Desk"}</span>
            </Link>
            <Link
              href={`/${appLocale}/visa/success-history`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/25"
            >
              <Award className="h-3.5 w-3.5" />
              <span>{appLocale === "bn" ? "সফলতার ইতিহাস" : "Success History"}</span>
            </Link>
            <Link
              href={`/${appLocale}/visa/corporate-clients`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/25"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>{appLocale === "bn" ? "কর্পোরেট ও ডিমান্ড ফর্ম" : "Corporate Clients & Demand"}</span>
            </Link>
          </div>
        }
        leftAction={{
          label: appLocale === "bn" ? "ভিসা ও ডকুমেন্ট যাচাই কেন্দ্র" : "Visa Check Hub",
          href: "/visa/verification",
        }}
        rightAction={{
          label: appLocale === "bn" ? "নিয়োগদাতা ডিমান্ড ফর্ম" : "Employer Demand Form",
          href: "/visa/corporate-clients",
        }}
      />

      <section id="results" className="mx-auto max-w-7xl px-4 py-12">
        <VisaJobsClient
          locale={appLocale}
          countries={data.countries || []}
          visaInfos={data.visaInfos || []}
          jobs={data.jobs || []}
          hotline={hotline}
          whatsappNumber={whatsappNumber}
          initialCountry={sp.country || "all"}
          initialPosition={sp.position || ""}
          initialVisaCategory={sp.visaCategory || ""}
        />
      </section>
    </div>
  );
}
