import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Users, Images, Clapperboard, ArrowRight } from "lucide-react";
import { getCompanyData, getPageConfig } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

export const dynamic = "force-dynamic";

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, pageConfig] = await Promise.all([getCompanyData(), getPageConfig("company")]);
  const about = data.aboutUs;
  const hero = pageConfig?.hero;

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[#062B5B] py-16 text-white">
        <Image
          src={hero?.desktopImage || "/images/demo/company-office.webp"}
          alt={localizeField(hero?.heading, appLocale, "Shukran Air International & SEPARA Overseas")}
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
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#062B5B]/90 via-[#062B5B]/65 to-transparent" />
        <div className="relative z-10 mx-auto max-w-7xl px-4">
          <div className="max-w-3xl space-y-4">
            <Badge variant="navy" className="border border-blue-300/30 bg-white/15 backdrop-blur-xs">
              {localizeField(hero?.badgeText, appLocale, "COMPANY PROFILE & GALLERY")}
            </Badge>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              {localizeField(
                hero?.heading,
                appLocale,
                about ? localizeField(about.title, appLocale) : "Shukran Air International & SEPARA Overseas"
              )}
            </h1>
            <p className="text-base text-blue-100 sm:text-lg">
              {localizeField(
                hero?.description,
                appLocale,
                about ? localizeField(about.subtitle, appLocale) : ""
              )}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link href={`/${appLocale}/company/management`} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0057D9]">
                <Users className="h-4 w-4" />
                <span>{appLocale === "bn" ? "ব্যবস্থাপনা পর্ষদ" : "Management Board"}</span>
              </Link>
              <Link href={`/${appLocale}/company/gallery`} className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/25">
                <Images className="h-4 w-4" />
                <span>{appLocale === "bn" ? "ফটো গ্যালারি" : "Photo Gallery"}</span>
              </Link>
              <Link href={`/${appLocale}/company/videos`} className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/25">
                <Clapperboard className="h-4 w-4" />
                <span>{appLocale === "bn" ? "ভিডিও গ্যালারি" : "Video Gallery"}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Body */}
      <ScrollReveal>
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid items-center gap-8 rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-extrabold text-[#062B5B]">
                {appLocale === "bn" ? "প্রতিষ্ঠান পরিচিতি" : "Company Profile"}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#0F172A]">
                {about ? localizeField(about.body, appLocale) : ""}
              </p>
            </div>
            <div className="relative h-56 overflow-hidden rounded-2xl border border-[#E2E8F0] shadow-xs sm:h-64 lg:col-span-5">
              <Image
                src="/images/demo/company-office.webp"
                alt={appLocale === "bn" ? "ঢাকা প্রধান কার্যালয় পরামর্শ কেন্দ্র" : "Dhaka Head Office Consultation"}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Management Preview */}
      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? "ব্যবস্থাপনা পর্ষদ" : "Management Board & Leadership"}
          </h2>
          <Link href={`/${appLocale}/company/management`} className="inline-flex items-center gap-1 text-sm font-bold text-[#0057D9] hover:underline">
            <span>View Full Board (12 Roles)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(data.team || []).slice(0, 4).map((m: { _id: string; name: { en: string; bn?: string }; designation: { en: string; bn?: string }; bio?: { en: string; bn?: string } }) => (
            <div key={m._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <Badge variant="blue">{localizeField(m.designation, appLocale)}</Badge>
              <h3 className="mt-2 font-bold text-[#062B5B]">{localizeField(m.name, appLocale)}</h3>
              <p className="mt-1 text-xs text-[#64748B]">{localizeField(m.bio, appLocale)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Licenses & Memberships */}
      <section className="border-t border-[#E2E8F0] bg-[#EFF6FF]/60 py-12">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-6 text-2xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? "সরকারি লাইসেন্স ও সদস্যপদ" : "Government Licenses & Memberships"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data.accreditations || []).map((acc: { _id: string; shortCode: string; name: { en: string; bn?: string }; licenseNumber?: string; description?: { en: string; bn?: string } }) => (
              <div key={acc._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center gap-2 text-[#0057D9]">
                  <ShieldCheck className="h-5 w-5" />
                  <span className="font-extrabold">{acc.shortCode}</span>
                </div>
                <h3 className="mt-2 font-bold text-[#0F172A]">{localizeField(acc.name, appLocale)}</h3>
                {acc.licenseNumber && <div className="mt-1 text-xs font-bold text-[#0057D9]">{acc.licenseNumber}</div>}
                <p className="mt-2 text-xs text-[#64748B]">{localizeField(acc.description, appLocale)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
