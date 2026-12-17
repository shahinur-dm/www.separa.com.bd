import Link from "next/link";
import { ShieldCheck, HelpCircle, Award, Building2 } from "lucide-react";
import { getVisaRecruitmentData, getSiteShellData } from "@/lib/public-data";
import type { AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { VisaJobsClient } from "@/components/visa/VisaJobsClient";

export const dynamic = "force-dynamic";

export default async function VisaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell] = await Promise.all([getVisaRecruitmentData(), getSiteShellData()]);
  const hotline = shell.settings?.hotline || "+880 1805-051199";
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#062B5B] to-[#0057D9] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl space-y-4">
            <Badge variant="navy" className="border border-blue-300/30 bg-white/10">
              SEPARA OVERSEAS • RL-2445
            </Badge>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              {appLocale === "bn"
                ? "বিদেশে চাকরি, ভিসা তথ্য ও যাচাই কেন্দ্র"
                : "Overseas Jobs, Visa Information & Verification Hub"}
            </h1>
            <p className="text-base text-blue-100 sm:text-lg">
              {appLocale === "bn"
                ? "কুয়েত, মালদ্বীপ, সৌদি আরব, ইতালিসহ বিভিন্ন দেশের চাকরি এবং অফিশিয়াল ভিসা-মেডিকেল যাচাই পোর্টাল।"
                : "Explore country-wise employment opportunities, direct official visa check portals, outbound help desk, and B2B corporate recruitment."}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                href={`/${appLocale}/visa/verification`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0057D9] hover:bg-[#EFF6FF]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{appLocale === "bn" ? "ভিসা ও ডকুমেন্ট যাচাই" : "Visa & Document Check"}</span>
              </Link>
              <Link
                href={`/${appLocale}/visa/help-desk`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <HelpCircle className="h-4 w-4" />
                <span>{appLocale === "bn" ? "যাত্রী হেল্প ডেস্ক" : "Passenger Help Desk"}</span>
              </Link>
              <Link
                href={`/${appLocale}/visa/success-history`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <Award className="h-4 w-4" />
                <span>{appLocale === "bn" ? "সফলতার ইতিহাস" : "Success History"}</span>
              </Link>
              <Link
                href={`/${appLocale}/visa/corporate-clients`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <Building2 className="h-4 w-4" />
                <span>{appLocale === "bn" ? "কর্পোরেট ও ডিমান্ড ফর্ম" : "Corporate Clients & Demand"}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <VisaJobsClient
          locale={appLocale}
          countries={data.countries || []}
          visaInfos={data.visaInfos || []}
          jobs={data.jobs || []}
          hotline={hotline}
          whatsappNumber={whatsappNumber}
        />
      </section>
    </div>
  );
}
