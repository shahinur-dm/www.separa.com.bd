import Link from "next/link";
import { CheckCircle2, ExternalLink, HeartPulse, RotateCcw, ShieldCheck } from "lucide-react";
import {
  getMedicalSupportData,
  getPageConfig,
  getSearchCatalogData,
  getSiteShellData,
} from "@/lib/public-data";
import { buildWhatsAppUrl, localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { VideoEmbedCard } from "@/components/shared/VideoEmbedCard";
import { PageHeroWithSearch } from "@/components/shared/PageHeroWithSearch";
import { ScrollReveal, StaggerGrid, StaggerItem } from "@/components/shared/ScrollReveal";

export const dynamic = "force-dynamic";

export default async function MedicalSupportPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ serviceType?: string; q?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell, pageConfig, catalog] = await Promise.all([
    getMedicalSupportData(),
    getSiteShellData(),
    getPageConfig("medical-support"),
    getSearchCatalogData(),
  ]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const zh = data.zeroHarassment;
  const allServices = data.services || [];

  const qLower = (sp.q || "").trim().toLowerCase();
  const filteredServices = allServices.filter(
    (svc: {
      serviceType: string;
      title: { en: string; bn?: string };
      description: { en: string; bn?: string };
    }) => {
      if (sp.serviceType && svc.serviceType !== sp.serviceType) return false;
      if (qLower) {
        const hay = `${svc.serviceType} ${svc.title.en} ${svc.title.bn || ""} ${svc.description.en}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    }
  );
  const hasFilters = Boolean(sp.serviceType || sp.q);

  return (
    <div className="bg-white">
      <PageHeroWithSearch
        locale={appLocale}
        pageConfig={pageConfig}
        activeService="medical"
        catalog={catalog}
        whatsappNumber={whatsappNumber}
        initialSearchValues={{
          serviceType: sp.serviceType || "",
          q: sp.q || "",
        }}
        leftAction={{
          label: appLocale === "bn" ? "অফিশিয়াল Wafid.com খুলুন" : "Verify Medical Status (Wafid.com)",
          href: "https://wafid.com/",
          isExternal: true,
        }}
        rightAction={{
          label: appLocale === "bn" ? "হোয়াটসঅ্যাপে মেডিকেল বুক করুন" : "Book Your Medical via WhatsApp",
          href: buildWhatsAppUrl(
            whatsappNumber,
            "Assalamu Alaikum, I want to book GAMCA / Wafid Medical Support."
          ),
          isWhatsapp: true,
        }}
      />

      {/* Services Cards */}
      <section id="results" className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
              {appLocale === "bn" ? "বিদেশগামী কর্মী মেডিকেল সহায়তা" : "Expat Worker Healthcare Coordination"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B] sm:text-3xl">
              {appLocale === "bn" ? "গামকা ও মেডিকেল সাপোর্ট সেবাসমূহ" : "GAMCA & Wafid Medical Support Services"}
            </h2>
          </div>
          {hasFilters && (
            <Link
              href={`/${appLocale}/medical-support#results`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] px-4 py-2 text-xs font-bold text-[#0057D9] hover:bg-[#DBEAFE]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{appLocale === "bn" ? "সব সেবা দেখুন" : "Clear Filters"}</span>
            </Link>
          )}
        </div>

        {filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-10 text-center text-sm text-[#64748B]">
            <p>
              {appLocale === "bn"
                ? "আপনার অনুসন্ধান অনুযায়ী কোনো মেডিকেল সেবা পাওয়া যায়নি।"
                : "No medical support service matches your search query."}
            </p>
            <Link
              href={`/${appLocale}/medical-support#results`}
              className="mt-4 inline-flex rounded-xl bg-[#0057D9] px-5 py-2.5 text-xs font-bold text-white"
            >
              {appLocale === "bn" ? "সকল মেডিকেল সেবা দেখুন" : "View All Medical Services"}
            </Link>
          </div>
        ) : (
          <StaggerGrid className="grid gap-6 md:grid-cols-2">
            {filteredServices.map((svc: {
              _id: string;
              title: { en: string; bn?: string };
              description: { en: string; bn?: string };
              requiredDocuments?: { en: string[]; bn: string[] };
              steps?: { en: string[]; bn: string[] };
              officialPortalUrl: string;
            }) => {
              const docs =
                (appLocale === "bn" && svc.requiredDocuments?.bn?.length
                  ? svc.requiredDocuments.bn
                  : svc.requiredDocuments?.en) || [];
              const steps =
                (appLocale === "bn" && svc.steps?.bn?.length ? svc.steps.bn : svc.steps?.en) || [];

              return (
                <StaggerItem key={svc._id}>
                  <div className="flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-center gap-2 text-[#0057D9]">
                      <HeartPulse className="h-5 w-5" />
                      <h3 className="text-xl font-bold text-[#062B5B]">{localizeField(svc.title, appLocale)}</h3>
                    </div>
                    <p className="mt-2 text-sm text-[#64748B]">{localizeField(svc.description, appLocale)}</p>

                    <div className="mt-4 grid gap-4 rounded-xl bg-[#EFF6FF]/60 p-4 sm:grid-cols-2">
                      <div>
                        <div className="text-xs font-bold uppercase text-[#062B5B]">Required Documents</div>
                        <ul className="mt-2 space-y-1 text-xs">
                          {docs.map((d, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0057D9]" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="text-xs font-bold uppercase text-[#062B5B]">Support Steps</div>
                        <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-[#0F172A]">
                          {steps.map((st, i) => (
                            <li key={i}>{st}</li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <WhatsAppButton
                        phone={whatsappNumber}
                        message={`Assalamu Alaikum, I need help with ${svc.title.en}`}
                        label="WhatsApp Support"
                        size="sm"
                      />
                      <a
                        href={svc.officialPortalUrl || "https://wafid.com/"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 text-xs font-bold text-[#0057D9] hover:bg-[#EFF6FF]"
                      >
                        <span>Official Wafid Portal</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </section>

      {/* Zero Harassment & Full Transparency */}
      <ScrollReveal>
        <section className="border-y border-[#E2E8F0] bg-[#EFF6FF]/70 py-14">
          <div className="mx-auto max-w-7xl px-4">
            <div className="rounded-2xl border border-[#BFDBFE] bg-white p-6 sm:p-10">
              <div className="flex items-center gap-2 text-[#0057D9]">
                <ShieldCheck className="h-6 w-6" />
                <span className="text-xs font-bold uppercase tracking-wider">Agency Support Disclaimer &amp; Ethics</span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-[#062B5B]">
                {zh ? localizeField(zh.title, appLocale) : "Zero Harassment & Full Transparency"}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                {zh
                  ? localizeField(zh.subtitle, appLocale)
                  : "Shukran Air International & SEPARA Overseas provide orientation and appointment assistance; official medical testing and certification are conducted solely by Gulf Health Council (Wafid) authorized medical centers."}
              </p>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {(zh?.highlights || []).map((h: { title: { en: string; bn?: string }; description: { en: string; bn?: string } }, idx: number) => (
                  <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-5">
                    <h3 className="font-bold text-[#062B5B]">{localizeField(h.title, appLocale)}</h3>
                    <p className="mt-1 text-xs text-[#64748B]">{localizeField(h.description, appLocale)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Reviews & Video */}
      <ScrollReveal>
        <section className="mx-auto max-w-7xl px-4 py-14">
          <h2 className="mb-6 text-2xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? "মতামত ও ভিডিও গাইড" : "Worker Reviews & Video Guidance"}
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {(data.reviews || []).map((r: { _id: string; authorName: string; quote: { en: string; bn?: string }; isDemo?: boolean }) => (
              <div key={r._id} className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-6">
                <p className="text-sm text-[#0F172A]">&ldquo;{localizeField(r.quote, appLocale)}&rdquo;</p>
                <div className="mt-2 flex items-center justify-between text-xs font-bold text-[#062B5B]">
                  <span>{r.authorName}</span>
                  {r.isDemo && <Badge variant="warning">Demo</Badge>}
                </div>
              </div>
            ))}
          </div>
          {(data.videos || []).length > 0 && (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {(data.videos || []).map((v: { _id: string; title: { en: string; bn?: string }; description?: { en: string; bn?: string }; platform: "youtube" | "facebook"; videoUrl: string; embedId?: string; thumbnailUrl?: string }) => (
                <VideoEmbedCard
                  key={v._id}
                  title={localizeField(v.title, appLocale)}
                  description={localizeField(v.description, appLocale)}
                  platform={v.platform}
                  videoUrl={v.videoUrl}
                  embedId={v.embedId}
                  thumbnailUrl={v.thumbnailUrl}
                  watchLabel={appLocale === "bn" ? "ভিডিও দেখুন" : "Watch Video"}
                />
              ))}
            </div>
          )}
        </section>
      </ScrollReveal>
    </div>
  );
}
