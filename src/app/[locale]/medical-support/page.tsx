import { CheckCircle2, ExternalLink, HeartPulse, ShieldCheck } from "lucide-react";
import { getMedicalSupportData, getSiteShellData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { VideoEmbedCard } from "@/components/shared/VideoEmbedCard";

export const dynamic = "force-dynamic";

export default async function MedicalSupportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell] = await Promise.all([getMedicalSupportData(), getSiteShellData()]);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const zh = data.zeroHarassment;

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#062B5B] to-[#0057D9] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl space-y-4">
            <Badge variant="navy" className="border border-blue-300/30 bg-white/10">
              MEDICAL FOR EXPAT WORKERS ONLY
            </Badge>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              {appLocale === "bn"
                ? "গামকা মেডিকেল সাপোর্ট ও ফিট কার্ড সহায়তা"
                : "GAMCA Medical Support & Wafid Assistance"}
            </h1>
            <p className="text-base text-blue-100 sm:text-lg">
              {appLocale === "bn"
                ? "টেস্ট মেডিকেল সাপোর্ট, গামকা স্লিপ, ফিট কার্ড সহায়তা এবং সরাসরি অফিশিয়াল ওয়াফিদ স্ট্যাটাস যাচাই — শূন্য হয়রানি ও সম্পূর্ণ স্বচ্ছতা।"
                : "Step-by-step agency assistance for GAMCA/Wafid slips, medical test preparation, fit card tracking, and direct official status links."}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <WhatsAppButton
                phone={whatsappNumber}
                message="Assalamu Alaikum, I want to book GAMCA / Wafid Medical Support."
                label={appLocale === "bn" ? "হোয়াটসঅ্যাপে মেডিকেল বুক করুন" : "Book Your Medical via WhatsApp"}
                size="lg"
              />
              <a
                href="https://wafid.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white hover:bg-white/20"
              >
                <span>{appLocale === "bn" ? "অফিশিয়াল Wafid.com খুলুন" : "Verify Medical Status (Wafid.com)"}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Services Cards */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          {(data.services || []).map((svc: {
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
              <div key={svc._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
                <div className="flex items-center gap-2 text-[#0057D9]">
                  <HeartPulse className="h-5 w-5" />
                  <h2 className="text-xl font-bold text-[#062B5B]">{localizeField(svc.title, appLocale)}</h2>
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

                <div className="mt-4 flex flex-wrap gap-2">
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
            );
          })}
        </div>
      </section>

      {/* Zero Harassment & Full Transparency */}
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

      {/* Reviews & Video */}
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
    </div>
  );
}
