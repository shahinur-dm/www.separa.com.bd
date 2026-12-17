import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Plane, Star, Users, ShieldCheck } from "lucide-react";
import { getHajjModuleData, getSiteShellData } from "@/lib/public-data";
import { formatCurrency, localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";

export const dynamic = "force-dynamic";

export default async function HajjLandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell] = await Promise.all([getHajjModuleData(), getSiteShellData()]);

  const hajjYear = data.settings?.defaultHajjYear || "2028";
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const packages = data.packages || [];
  const why = data.whyChooseUs;
  const reviews = data.reviews || [];

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-[#062B5B] to-[#0057D9] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl space-y-4">
            <Badge variant="navy" className="border border-blue-300/30 bg-white/10">
              {appLocale === "bn" ? `হজ ${hajjYear}` : `HAJJ ${hajjYear}`}
            </Badge>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              {appLocale === "bn"
                ? `হজ ${hajjYear} প্যাকেজ ও নিবন্ধন নির্দেশিকা`
                : `Hajj ${hajjYear} Packages & Guided Registration`}
            </h1>
            <p className="text-base text-blue-100 sm:text-lg">
              {appLocale === "bn"
                ? "প্রাক-নিবন্ধন, চূড়ান্ত নিবন্ধন, অভিজ্ঞ মুয়াল্লিম, শরিয়াহ পরামর্শ এবং মক্কা-মদিনা আবাসনসহ সম্পূর্ণ হজ সেবা।"
                : "Complete pilgrimage planning with pre-registration support, experienced Muallim & Shariah guidance, transparent hotel distances, and Bengali meals."}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/${appLocale}/hajj/register`}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0057D9] hover:bg-[#EFF6FF]"
              >
                <span>{appLocale === "bn" ? "নিবন্ধন ও ডকুমেন্ট জমা দিন" : "Start Registration (NID / Passport)"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/${appLocale}/hajj/customize`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
              >
                <span>{appLocale === "bn" ? "কাস্টমাইজ প্যাকেজ" : "Customize Hajj Package"}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Hajj Packages */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
              {appLocale === "bn" ? `হজ ${hajjYear} প্যাকেজ তালিকা` : `Hajj ${hajjYear} Offerings`}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B] sm:text-3xl">
              {appLocale === "bn" ? "হজ প্যাকেজসমূহ" : "Available Hajj Packages"}
            </h2>
          </div>
          <Link
            href={`/${appLocale}/hajj/customize`}
            className="text-sm font-bold text-[#0057D9] hover:underline"
          >
            {appLocale === "bn" ? "পরিবার বা ভিআইপি কাস্টম কোটেশন →" : "Request Family / VIP Custom Quote →"}
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {packages.map((pkg: {
            _id: string;
            slug: string;
            title: { en: string; bn?: string };
            durationDays: number;
            makkahDistanceMeters: number;
            madinahDistanceMeters: number;
            hotelRating: number;
            airline: { en: string; bn?: string };
            mealPlan: { en: string; bn?: string };
            price: number;
            currency: string;
            coverImage?: string;
            isDemo?: boolean;
          }) => {
            const title = localizeField(pkg.title, appLocale);
            return (
              <div
                key={pkg._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm"
              >
                <div className="relative h-48 bg-[#062B5B]">
                  {pkg.coverImage && (
                    <img src={pkg.coverImage} alt={title} className="h-full w-full object-cover" />
                  )}
                  <div className="absolute left-3 top-3 flex gap-2">
                    <Badge variant="navy">Hajj {hajjYear}</Badge>
                    {pkg.isDemo && <Badge variant="warning">Sample Rate</Badge>}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-bold text-[#0F172A]">{title}</h3>
                  <div className="mt-4 space-y-2 text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <Plane className="h-4 w-4 text-[#0057D9]" />
                      <span>{localizeField(pkg.airline, appLocale)} • {pkg.durationDays} {appLocale === "bn" ? "দিন" : "Days"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#0057D9]" />
                      <span>Makkah: {pkg.makkahDistanceMeters}m • Madinah: {pkg.madinahDistanceMeters}m</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-amber-500" />
                      <span>{pkg.hotelRating}-Star Hotel • {localizeField(pkg.mealPlan, appLocale)}</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="mb-4 flex items-baseline justify-between border-t border-[#E2E8F0] pt-4">
                      <span className="text-xs text-[#64748B]">{appLocale === "bn" ? "প্যাকেজ ফি" : "Package Fee"}</span>
                      <span className="text-xl font-extrabold text-[#0057D9]">
                        {formatCurrency(pkg.price, pkg.currency, appLocale)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/${appLocale}/hajj/${pkg.slug}`}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#0057D9] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#062B5B]"
                      >
                        <span>{appLocale === "bn" ? "বিস্তারিত" : "View Details"}</span>
                      </Link>
                      <WhatsAppButton
                        phone={whatsappNumber}
                        message={`Assalamu Alaikum, I want details about ${title}`}
                        label="WhatsApp"
                        size="sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3-Step Registration Process */}
      <section className="border-y border-[#E2E8F0] bg-[#EFF6FF]/60 py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
                {appLocale === "bn" ? "হজ নিবন্ধন প্রক্রিয়া" : "Registration Workflow"}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B]">
                {appLocale === "bn" ? "৩ ধাপে হজ নিবন্ধন কার্যক্রম" : "3-Step Hajj Registration Process"}
              </h2>
            </div>
            <Link
              href={`/${appLocale}/hajj/register`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0057D9] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#062B5B]"
            >
              <span>{appLocale === "bn" ? "এনআইডি / পাসপোর্ট জমা দিন" : "Submit NID / Passport"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                step: "Step 1",
                title: appLocale === "bn" ? "প্রাক-নিবন্ধন (Pre-Registration)" : "Pre-Registration / প্রাক-নিবন্ধন",
                desc: appLocale === "bn"
                  ? "বৈধ এনআইডি ও পাসপোর্ট তথ্যসহ প্রাথমিক নিবন্ধন সিরিয়াল সংরক্ষণ।"
                  : "Submit NID/Passport details with consent to begin official pre-registration serial processing.",
              },
              {
                step: "Step 2",
                title: appLocale === "bn" ? "চূড়ান্ত নিবন্ধন (Final Registration)" : "Final Registration / চূড়ান্ত নিবন্ধন",
                desc: appLocale === "bn"
                  ? "সরকারি ঘোষণা অনুযায়ী প্যাকেজ নির্বাচন ও চূড়ান্ত নিবন্ধন সম্পন্ন।"
                  : "Package confirmation, pilgrim biometric coordination, and final registration documentation.",
              },
              {
                step: "Step 3",
                title: appLocale === "bn" ? "নিবন্ধন পরবর্তী প্রশিক্ষণ ও ভিসা" : "Post-Registration Training & Visa Processing",
                desc: appLocale === "bn"
                  ? "শরিয়াহ প্রশিক্ষণ, টিকা, ভিসা ইস্যু, টিকেট ও যাত্রা প্রস্তুতি।"
                  : "Muallim-led Hajj training seminars, vaccination guidance, visa issuance, and flight departure.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
                <Badge variant="blue">{item.step}</Badge>
                <h3 className="mt-3 text-lg font-bold text-[#062B5B]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#64748B]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us & Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[#0057D9]">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Why Choose Us?</span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-[#062B5B]">
              {why ? localizeField(why.title, appLocale) : "Why Choose Shukran Air International"}
            </h2>
            <div className="mt-5 space-y-4">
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

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/60 p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#0057D9]">
                <Users className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Hajj History & Reviews</span>
              </div>
              <Link href={`/${appLocale}/hajj/history`} className="text-xs font-bold text-[#0057D9] hover:underline">
                {appLocale === "bn" ? "সব রিভিউ পড়ুন →" : "Read All Reviews →"}
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              {reviews.map((r: { _id: string; authorName: string; authorLocation: string; quote: { en: string; bn?: string }; isDemo?: boolean }) => (
                <div key={r._id} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <p className="text-sm text-[#0F172A]">&ldquo;{localizeField(r.quote, appLocale)}&rdquo;</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#64748B]">
                    <span className="font-bold text-[#062B5B]">{r.authorName} • {r.authorLocation}</span>
                    {r.isDemo && <Badge variant="warning">Demo</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
