import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import {
  getPageConfig,
  getSearchCatalogData,
  getSiteShellData,
  getUmrahModuleData,
} from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { UmrahPackagesClient } from "@/components/umrah/UmrahPackagesClient";
import { PageHeroWithSearch } from "@/components/shared/PageHeroWithSearch";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

export const dynamic = "force-dynamic";

export default async function UmrahPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    month?: string;
    package?: string;
    duration?: string;
    distance?: string;
    priceRange?: string;
    category?: string;
  }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell, pageConfig, catalog] = await Promise.all([
    getUmrahModuleData(),
    getSiteShellData(),
    getPageConfig("umrah"),
    getSearchCatalogData(),
  ]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const why = data.whyChooseUs;
  const packages = data.packages || [];

  return (
    <div className="bg-white">
      <PageHeroWithSearch
        locale={appLocale}
        pageConfig={pageConfig}
        activeService="umrah"
        catalog={catalog}
        whatsappNumber={whatsappNumber}
        initialSearchValues={{
          month: sp.month || "",
          package: sp.package || "",
          duration: sp.duration || "",
          distance: sp.distance || "",
          priceRange: sp.priceRange || "",
        }}
        extraHeaderSlot={
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-bold text-blue-50 backdrop-blur-xs">
            {appLocale === "bn"
              ? `মোট ${packages.length}টি অনুমোদিত ওমরাহ প্যাকেজ`
              : `${packages.length} Active Umrah Packages`}
          </span>
        }
        leftAction={{
          label: appLocale === "bn" ? "কাস্টম ওমরাহ বিল্ডার" : "Customize Umrah Package (5 Steps)",
          href: "/umrah/customize",
        }}
        rightAction={{
          label: appLocale === "bn" ? "সেবার অভিজ্ঞতা ও রিভিউ" : "Service Experience & Reviews",
          href: "/umrah/reviews",
        }}
      />

      <section id="results" className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <UmrahPackagesClient
          packages={packages}
          locale={appLocale}
          whatsappNumber={whatsappNumber}
          initialFilters={{
            month: sp.month || "",
            packageSlug: sp.package || "",
            duration: sp.duration || "",
            distance: sp.distance || "",
            priceRange: sp.priceRange || "",
            category: sp.category || "all",
          }}
        />
      </section>

      {/* Why Choose Us & Visa/Transfer Info */}
      <ScrollReveal>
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
      </ScrollReveal>
    </div>
  );
}
