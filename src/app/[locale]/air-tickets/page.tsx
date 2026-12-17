import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import {
  getAirTicketsData,
  getPageConfig,
  getSearchCatalogData,
  getSiteShellData,
} from "@/lib/public-data";
import { buildWhatsAppUrl, localizeField, type AppLocale } from "@/lib/utils";
import { AirTicketsClient } from "@/components/air/AirTicketsClient";
import { ServiceNavStrip, ServiceSearchPanel } from "@/components/search/ServiceSearchPanel";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

export const dynamic = "force-dynamic";

export default async function AirTicketsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    tab?: string;
    category?: string;
    origin?: string;
    destination?: string;
    departureDate?: string;
    returnDate?: string;
    airline?: string;
    route?: string;
  }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell, pageConfig, catalog] = await Promise.all([
    getAirTicketsData(),
    getSiteShellData(),
    getPageConfig("air-tickets"),
    getSearchCatalogData(),
  ]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const safeTx = data.safeTransaction;

  const catParam = sp.category || sp.tab;
  const initialCategory =
    catParam === "expat" || catParam === "umrah" ? catParam : "all";

  const hero = pageConfig?.hero;
  const heroHeading = localizeField(
    hero?.heading,
    appLocale,
    appLocale === "bn"
      ? "প্রবাসী ও ওমরাহ স্পেশাল এয়ার টিকেট"
      : "Expat Special Fare & Umrah Air Tickets"
  );
  const heroDesc = localizeField(
    hero?.description,
    appLocale,
    appLocale === "bn"
      ? "সৌদি এয়ারলাইন্সসহ শীর্ষ এয়ারলাইন্সে নির্ধারিত তারিখের স্পেশাল ফেয়ার, হোয়াটসঅ্যাপ বুকিং ও অফিশিয়াল মানি রিসিট।"
      : "Admin-maintained special work-visa (Expat) and Umrah group fares on DAC–JED/MED/RUH/DMM routes with instant WhatsApp booking."
  );

  return (
    <div className="bg-white">
      {/* Screenshot 09 Inspired Split Hero with Top 6-Service Shortcut Strip */}
      <section className="relative overflow-hidden bg-[#062B5B] text-white">
        <Image
          src={hero?.desktopImage || "/images/demo/hero-airticket.webp"}
          alt={heroHeading}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: hero?.overlayColor || "#062B5B",
            opacity: typeof hero?.overlayOpacity === "number" ? hero.overlayOpacity : 0.62,
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#062B5B]/90 via-[#062B5B]/70 to-[#062B5B]/45" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-6 sm:pb-16 sm:pt-8">
          <div className="mb-8">
            <ServiceNavStrip locale={appLocale} activeService="air-tickets" floatingOverlap={false} />
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* LEFT SIDE: Badge, Heading, Description, Approved Service Highlights */}
            <div className="space-y-4 lg:col-span-6">
              <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-50 backdrop-blur-xs">
                {localizeField(hero?.badgeText, appLocale, "SPECIAL GROUP & EXPAT AIR FARES")}
              </span>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[44px]">
                {heroHeading}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
                {heroDesc}
              </p>

              <ul className="grid gap-2 pt-1 text-xs font-medium text-blue-50 sm:grid-cols-2 sm:text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>
                    {appLocale === "bn" ? "প্রবাসী ও ওমরাহ গ্রুপ ফেয়ার" : "Expat & Umrah Special Fares"}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>
                    {appLocale === "bn" ? "অফিশিয়াল মানি রিসিট ও পিএনআর যাচাই" : "Official Receipt & PNR Support"}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>DAC – JED / MED / RUH / DMM</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>
                    {appLocale === "bn" ? "সরাসরি হোয়াটসঅ্যাপ রিজার্ভেশন" : "Instant WhatsApp Reservation"}
                  </span>
                </li>
              </ul>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/${appLocale}/air-tickets#safe-transaction`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-5 text-sm font-bold text-white backdrop-blur-xs hover:bg-white/25"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {appLocale === "bn" ? "নিরাপদ লেনদেনের নিশ্চয়তা" : "Safe Transaction Guarantee"}
                  </span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    whatsappNumber,
                    "Assalamu Alaikum, I would like information about Expat / Umrah Special Air Fares."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#15803D] px-5 text-sm font-bold text-white shadow-md hover:bg-[#166534]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{appLocale === "bn" ? "হোয়াটসঅ্যাপ বুকিং" : "WhatsApp Book"}</span>
                </a>
              </div>
            </div>

            {/* RIGHT SIDE: Premium White Search Card */}
            <div className="lg:col-span-6">
              <ServiceSearchPanel
                locale={appLocale}
                activeService="air-tickets"
                catalog={catalog}
                hideTabs={true}
                compact={true}
                searchButtonLabel={
                  localizeField(
                    pageConfig?.searchConfig?.searchButtonLabel,
                    appLocale,
                    appLocale === "bn" ? "ফেয়ার খুঁজুন" : "Search Fares"
                  )
                }
                initialValues={{
                  origin: sp.origin || "",
                  destination: sp.destination || "",
                  departureDate: sp.departureDate || "",
                  returnDate: sp.returnDate || "",
                  airline: sp.airline || "",
                  category: initialCategory === "all" ? "" : initialCategory,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section id="results" className="mx-auto max-w-7xl px-4 py-12">
        <AirTicketsClient
          tickets={data.tickets || []}
          locale={appLocale}
          whatsappNumber={whatsappNumber}
          initialCategory={initialCategory}
          initialOrigin={sp.origin || ""}
          initialDestination={sp.destination || ""}
          initialDepartureDate={sp.departureDate || ""}
          initialReturnDate={sp.returnDate || ""}
          initialAirline={sp.airline || ""}
          initialRoute={sp.route || ""}
        />
      </section>

      {/* Why Book With Us & Safe Transaction Guarantee */}
      <ScrollReveal>
        <section id="why-book" className="border-t border-[#E2E8F0] bg-[#EFF6FF]/60 py-14">
          <div className="mx-auto max-w-7xl px-4">
            <div id="safe-transaction" className="rounded-2xl border border-[#BFDBFE] bg-white p-6 shadow-xs sm:p-10">
              <div className="flex items-center gap-2 text-[#0057D9]">
                <ShieldCheck className="h-6 w-6" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Why Book With Us &amp; Safe Transaction Guarantee
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-[#062B5B]">
                {safeTx ? localizeField(safeTx.title, appLocale) : "Hassle-Free Booking & Safe Transaction Guarantee"}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                {safeTx ? localizeField(safeTx.subtitle, appLocale) : ""}
              </p>

              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {(safeTx?.highlights || []).map((h: { title: { en: string; bn?: string }; description: { en: string; bn?: string } }, idx: number) => (
                  <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-5">
                    <CheckCircle2 className="h-5 w-5 text-[#0057D9]" />
                    <h3 className="mt-2 font-bold text-[#062B5B]">{localizeField(h.title, appLocale)}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      {localizeField(h.description, appLocale)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
