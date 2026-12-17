import { CheckCircle2, Compass } from "lucide-react";
import {
  getPageConfig,
  getSearchCatalogData,
  getSiteShellData,
  getToursData,
} from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { ToursClient } from "@/components/tours/ToursClient";
import { PageHeroWithSearch } from "@/components/shared/PageHeroWithSearch";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

export const dynamic = "force-dynamic";

export default async function ToursPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; destination?: string; duration?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell, pageConfig, catalog] = await Promise.all([
    getToursData(),
    getSiteShellData(),
    getPageConfig("tours"),
    getSearchCatalogData(),
  ]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const initialCategory =
    sp.category === "domestic" || sp.category === "international" ? sp.category : "all";

  return (
    <div className="bg-white">
      <PageHeroWithSearch
        locale={appLocale}
        pageConfig={pageConfig}
        activeService="tours"
        catalog={catalog}
        whatsappNumber={whatsappNumber}
        initialSearchValues={{
          category: initialCategory === "all" ? "" : initialCategory,
          destination: sp.destination || "",
          duration: sp.duration || "",
        }}
        leftAction={{
          label: appLocale === "bn" ? "দেশীয় ট্যুর" : "Domestic Tours",
          href: "/tours?category=domestic#results",
        }}
        rightAction={{
          label: appLocale === "bn" ? "আন্তর্জাতিক ট্যুর" : "International Tours",
          href: "/tours?category=international#results",
        }}
      />

      <section id="results" className="mx-auto max-w-7xl px-4 py-12">
        <ToursClient
          tours={data.tours || []}
          locale={appLocale}
          whatsappNumber={whatsappNumber}
          initialCategory={initialCategory}
          initialDestination={sp.destination || ""}
          initialDuration={sp.duration || ""}
        />
      </section>

      {/* Why Tour With Us & Satisfied Reviews */}
      <ScrollReveal>
        <section id="why-tour" className="border-t border-[#E2E8F0] bg-[#EFF6FF]/60 py-14">
          <div className="mx-auto max-w-7xl px-4">
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
                <div className="flex items-center gap-2 text-[#0057D9]">
                  <Compass className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">Why Tour With Us?</span>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold text-[#062B5B]">
                  {appLocale === "bn" ? "স্বচ্ছ প্যাকেজ ও ঝামেলামুক্ত ভ্রমণ" : "Transparent Holidays & Reliable Coordination"}
                </h2>
                <ul className="mt-4 space-y-3 text-sm text-[#0F172A]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0057D9]" />
                    <span>Verified 3-star &amp; 4-star hotels, AC transport / return airfare options</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0057D9]" />
                    <span>Day-by-day itinerary with clear included and excluded services</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0057D9]" />
                    <span>Dedicated tour coordinator &amp; WhatsApp support throughout the trip</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
                <h2 className="text-2xl font-extrabold text-[#062B5B]">
                  {appLocale === "bn" ? "সন্তুষ্ট ভ্রমণকারীদের মতামত" : "Satisfied Traveler Reviews"}
                </h2>
                <div className="mt-4 space-y-3">
                  {(data.reviews || []).length === 0 ? (
                    <p className="text-sm text-[#64748B]">
                      Verified tour customer reviews managed from Admin Panel will appear here.
                    </p>
                  ) : (
                    (data.reviews || []).map((r: { _id: string; authorName: string; quote: { en: string; bn?: string } }) => (
                      <div key={r._id} className="rounded-xl bg-[#EFF6FF]/60 p-4 text-sm">
                        <p>&ldquo;{localizeField(r.quote, appLocale)}&rdquo;</p>
                        <div className="mt-1 text-xs font-bold text-[#062B5B]">{r.authorName}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
