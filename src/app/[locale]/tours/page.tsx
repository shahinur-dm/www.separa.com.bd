import { CheckCircle2, Compass } from "lucide-react";
import { getToursData, getSiteShellData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { ToursClient } from "@/components/tours/ToursClient";

export const dynamic = "force-dynamic";

export default async function ToursPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell] = await Promise.all([getToursData(), getSiteShellData()]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const initialCategory =
    sp.category === "domestic" || sp.category === "international" ? sp.category : "all";

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#062B5B] to-[#0057D9] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl space-y-4">
            <Badge variant="navy" className="border border-blue-300/30 bg-white/10">
              DOMESTIC &amp; INTERNATIONAL HOLIDAYS
            </Badge>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              {appLocale === "bn" ? "দেশীয় ও আন্তর্জাতিক ট্যুর প্যাকেজ" : "Domestic & International Tour Packages"}
            </h1>
            <p className="text-base text-blue-100 sm:text-lg">
              {appLocale === "bn"
                ? "কক্সবাজার, কুয়াকাটা, মালয়েশিয়া, মালদ্বীপ ও সিঙ্গাপুর ভ্রমণের আকর্ষণীয় প্যাকেজ।"
                : "Handcrafted leisure and corporate tours across Cox's Bazar, Kuakata, Malaysia, Maldives, and Singapore."}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <ToursClient
          tours={data.tours || []}
          locale={appLocale}
          whatsappNumber={whatsappNumber}
          initialCategory={initialCategory}
        />
      </section>

      {/* Why Tour With Us & Satisfied Reviews */}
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
    </div>
  );
}
