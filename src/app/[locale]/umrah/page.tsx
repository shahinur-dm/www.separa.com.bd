import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { getUmrahModuleData, getSiteShellData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { UmrahPackagesClient } from "@/components/umrah/UmrahPackagesClient";

export const dynamic = "force-dynamic";

export default async function UmrahPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell] = await Promise.all([getUmrahModuleData(), getSiteShellData()]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const why = data.whyChooseUs;

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#062B5B] to-[#0057D9] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl space-y-4">
            <Badge variant="navy" className="border border-blue-300/30 bg-white/10">
              {appLocale === "bn" ? "ওমরাহ প্যাকেজসমূহ" : "UMRAH PACKAGES"}
            </Badge>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              {appLocale === "bn"
                ? "শান্তিপূর্ণ ও সুশৃঙ্খল ওমরাহ প্যাকেজ"
                : "Guided Umrah Packages & Custom Umrah Planner"}
            </h1>
            <p className="text-base text-blue-100 sm:text-lg">
              {appLocale === "bn"
                ? "১৪ দিনের নির্ধারিত গ্রুপ, মাসিক ও ফ্যামিলি প্যাকেজ — সৌদি এয়ারলাইন্স, বাংলা খাবার, জিয়ারাহ ও শুকরান গিফট প্যাকসহ।"
                : "Scheduled 14-day, monthly, and family Umrah packages with Saudi Airlines, clear 700–800m Haram hotel distance, Bengali meals, Ziyarah, and Da'ee guidance."}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/${appLocale}/umrah/customize`}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0057D9] hover:bg-[#EFF6FF]"
              >
                <span>{appLocale === "bn" ? "কাস্টম ওমরাহ প্যাকেজ তৈরি করুন" : "Customize Umrah Package (5 Steps)"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/${appLocale}/umrah/reviews`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
              >
                <span>{appLocale === "bn" ? "সেবার অভিজ্ঞতা ও রিভিউ" : "Service Experience & Reviews"}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <UmrahPackagesClient
          packages={data.packages || []}
          locale={appLocale}
          whatsappNumber={whatsappNumber}
        />
      </section>

      {/* Why Choose Us & Visa/Transfer Info */}
      <section id="why-choose-us" className="border-t border-[#E2E8F0] bg-[#EFF6FF]/60 py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[#0057D9]">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Why Choose Us?</span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-[#062B5B]">
                {why ? localizeField(why.title, appLocale) : "Seamless Umrah Care"}
              </h2>
              <div className="mt-4 space-y-4">
                {(why?.highlights || []).map((h: { title: { en: string; bn?: string }; description: { en: string; bn?: string } }, idx: number) => (
                  <div key={idx} className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0057D9]" />
                    <div>
                      <h3 className="font-bold text-[#0F172A]">{localizeField(h.title, appLocale)}</h3>
                      <p className="text-sm text-[#64748B]">{localizeField(h.description, appLocale)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <h2 className="text-2xl font-extrabold text-[#062B5B]">
                {appLocale === "bn" ? "ভিসা, এয়ারপোর্ট ট্রান্সফার ও ধর্মীয় কার্যক্রম" : "Visa, Transfers & Guided Rituals"}
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#64748B]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{appLocale === "bn" ? "দ্রুত ও স্বচ্ছ ওমরাহ ভিসা প্রসেসিং সহায়তা।" : "Complete Umrah visa processing & health insurance coordination."}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{appLocale === "bn" ? "জেদ্দা/মদিনা বিমানবন্দর থেকে এসি বাসে হোটেল ট্রান্সফার।" : "Meet & greet at Jeddah / Madinah airport with comfortable AC coach transfers."}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{appLocale === "bn" ? "মক্কা ও মদিনার ঐতিহাসিক স্থানে অভিজ্ঞ দায়ীসহ জিয়ারাহ।" : "Guided Ziyarah city tours in Makkah and Madinah led by knowledgeable Da'ee."}</span>
                </li>
              </ul>
              <Link
                href={`/${appLocale}/umrah/customize`}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0057D9] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#062B5B]"
              >
                <span>{appLocale === "bn" ? "কাস্টম ওমরাহ বিল্ডার শুরু করুন" : "Open 5-Step Custom Umrah Builder"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
