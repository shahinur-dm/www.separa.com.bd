import { CheckCircle2, ShieldCheck } from "lucide-react";
import { getAirTicketsData, getSiteShellData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { AirTicketsClient } from "@/components/air/AirTicketsClient";

export const dynamic = "force-dynamic";

export default async function AirTicketsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell] = await Promise.all([getAirTicketsData(), getSiteShellData()]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const safeTx = data.safeTransaction;

  const initialCategory =
    sp.tab === "expat" || sp.tab === "umrah" ? sp.tab : "all";

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#062B5B] to-[#0057D9] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl space-y-4">
            <Badge variant="navy" className="border border-blue-300/30 bg-white/10">
              SPECIAL GROUP &amp; EXPAT AIR FARES
            </Badge>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              {appLocale === "bn"
                ? "প্রবাসী ও ওমরাহ স্পেশাল এয়ার টিকেট"
                : "Expat Special Fare & Umrah Air Tickets"}
            </h1>
            <p className="text-base text-blue-100 sm:text-lg">
              {appLocale === "bn"
                ? "সৌদি এয়ারলাইন্সসহ শীর্ষ এয়ারলাইন্সে নির্ধারিত তারিখের স্পেশাল ফেয়ার, হোয়াটসঅ্যাপ বুকিং ও অফিশিয়াল মানি রিসিট।"
                : "Admin-maintained special work-visa (Expat) and Umrah group fares on DAC–JED/MED/RUH/DMM routes with instant WhatsApp booking."}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <AirTicketsClient
          tickets={data.tickets || []}
          locale={appLocale}
          whatsappNumber={whatsappNumber}
          initialCategory={initialCategory}
        />
      </section>

      {/* Why Book With Us & Safe Transaction Guarantee */}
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
    </div>
  );
}
