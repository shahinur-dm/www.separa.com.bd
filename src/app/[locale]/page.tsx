import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { getHomepageData, getPageConfig, getSearchCatalogData, getSiteShellData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { HeroSlider } from "@/components/home/HeroSlider";
import { QuickServiceGrid } from "@/components/home/QuickServiceGrid";
import { FeaturedPackages } from "@/components/home/FeaturedPackages";
import { VideoEmbedCard } from "@/components/shared/VideoEmbedCard";
import { ScrollReveal, StaggerGrid, StaggerItem } from "@/components/shared/ScrollReveal";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [home, shell, catalog, pageConfig] = await Promise.all([
    getHomepageData(),
    getSiteShellData(),
    getSearchCatalogData(),
    getPageConfig("home"),
  ]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";

  return (
    <div>
      {/* SECTION 01: HERO SLIDER WITH UPPER 6-SERVICE GRID & FLOATING SEARCH */}
      <HeroSlider
        banners={home.banners || []}
        heroServices={home.heroServices || []}
        locale={appLocale}
        whatsappNumber={whatsappNumber}
        catalog={catalog}
      />

      {/* SECTION 02: QUICK SERVICE GRID (Exact 8-block Client Layout) */}
      <QuickServiceGrid
        services={home.services || []}
        locale={appLocale}
        sectionTitle={
          localizeField(
            pageConfig?.sections?.find((s: { sectionKey: string }) => s.sectionKey === "quick-services")?.heading,
            appLocale,
            appLocale === "bn"
              ? "মূল ট্রাভেল ও ওভারসিজ সেবাসমূহ"
              : "Core Travel & Overseas Services"
          )
        }
        sectionSubtitle={
          localizeField(
            pageConfig?.sections?.find((s: { sectionKey: string }) => s.sectionKey === "quick-services")?.subtitle,
            appLocale,
            appLocale === "bn"
              ? "হজ, ওমরাহ, ভিসা তথ্য, প্রতিষ্ঠানের কার্যক্রম, স্পেশাল এয়ার টিকেট, ট্যুর ও মেডিকেল সাপোর্ট।"
              : "Direct access to Hajj, Umrah, overseas jobs, company gallery, special air fares, tours, medical support & visa check."
          )
        }
      />

      {/* SECTION 03: FEATURED PACKAGES */}
      <FeaturedPackages
        locale={appLocale}
        hajjPackages={home.hajjPackages || []}
        umrahPackages={home.umrahPackages || []}
        tourPackages={home.tourPackages || []}
        whatsappNumber={whatsappNumber}
        title={appLocale === "bn" ? "বিশেষ প্যাকেজসমূহ" : "Featured Travel & Pilgrimage Packages"}
        subtitle={
          appLocale === "bn"
            ? "হজ, ওমরাহ, দেশীয় ও আন্তর্জাতিক ভ্রমণ প্যাকেজগুলো বেছে নিন।"
            : "Compare scheduled Hajj, Umrah, domestic, and international packages."
        }
      />

      {/* SECTION 04: COMPANY ACTIVITIES & VIDEO GALLERY */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
                {appLocale === "bn" ? "কার্যক্রম ও ভিডিও" : "Media & Updates"}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B] sm:text-3xl">
                {appLocale === "bn"
                  ? "প্রতিষ্ঠানের কার্যক্রম ও ভিডিও গ্যালারি"
                  : "Company Activities & Video Gallery"}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                {appLocale === "bn"
                  ? "সাম্প্রতিক হাজী বিদায়, কর্মী প্রেরণ এবং গ্রাহক অভিজ্ঞতা।"
                  : "Recent pilgrim send-offs, overseas worker deployments, and traveler stories."}
              </p>
            </div>
            <Link
              href={`/${appLocale}/company/gallery`}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] px-4 py-2.5 text-sm font-bold text-[#0057D9] hover:bg-[#0057D9] hover:text-white"
            >
              <span>{appLocale === "bn" ? "সব গ্যালারি দেখুন" : "View All Gallery"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <StaggerGrid className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(home.videos || []).slice(0, 3).map((v: {
              _id: string;
              title: { en: string; bn?: string };
              description?: { en: string; bn?: string };
              platform: "youtube" | "facebook";
              videoUrl: string;
              embedId?: string;
              thumbnailUrl?: string;
            }) => (
              <StaggerItem key={v._id}>
                <VideoEmbedCard
                  title={localizeField(v.title, appLocale)}
                  description={localizeField(v.description, appLocale)}
                  platform={v.platform}
                  videoUrl={v.videoUrl}
                  embedId={v.embedId}
                  thumbnailUrl={v.thumbnailUrl}
                  watchLabel={appLocale === "bn" ? "ভিডিও দেখুন" : "Watch Video"}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 05: OFFICIAL ACCREDITATIONS */}
      <section className="border-t border-[#E2E8F0] bg-[#EFF6FF]/70 py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
              {appLocale === "bn" ? "স্বীকৃতি ও সদস্যপদ" : "Trust & Verification"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B]">
              {appLocale === "bn" ? "অনুমোদন ও সদস্যপদসমূহ" : "Official Accreditations & Memberships"}
            </h2>
          </div>

          <ScrollReveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(home.accreditations || []).map((acc: {
              _id: string;
              shortCode: string;
              name: { en: string; bn?: string };
              licenseNumber?: string;
            }) => (
              <div
                key={acc._id}
                className="flex flex-col items-center rounded-2xl border border-[#E2E8F0] bg-white p-5 text-center shadow-xs transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0057D9]">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <div className="mt-3 text-lg font-extrabold tracking-tight text-[#062B5B]">
                  {acc.shortCode}
                </div>
                <div className="mt-1 text-xs font-medium text-[#64748B]">
                  {localizeField(acc.name, appLocale)}
                </div>
                {acc.licenseNumber && (
                  <div className="mt-2 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#0057D9]">
                    {acc.licenseNumber}
                  </div>
                )}
              </div>
            ))}
          </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
