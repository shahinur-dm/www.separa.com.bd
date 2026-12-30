import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Plane,
  Star,
  Users,
  ShieldCheck,
  RotateCcw,
  Utensils,
  Sparkles,
} from "lucide-react";
import {
  getHajjModuleData,
  getPageConfig,
  getSearchCatalogData,
  getSiteShellData,
} from "@/lib/public-data";
import { formatCurrency, localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { PageHeroWithSearch } from "@/components/shared/PageHeroWithSearch";
import { ScrollReveal, StaggerGrid, StaggerItem } from "@/components/shared/ScrollReveal";

export const dynamic = "force-dynamic";

export default async function HajjLandingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ year?: string; package?: string; duration?: string; priceRange?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const [data, shell, pageConfig, catalog] = await Promise.all([
    getHajjModuleData(),
    getSiteShellData(),
    getPageConfig("hajj"),
    getSearchCatalogData(),
  ]);

  const hajjYear = data.settings?.defaultHajjYear || "2028";
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const allPackages = data.packages || [];
  const why = data.whyChooseUs;
  const reviews = data.reviews || [];

  const filteredPackages = allPackages.filter(
    (pkg: {
      slug: string;
      hajjYear: string;
      durationDays: number;
      price: number;
    }) => {
      if (sp.year && pkg.hajjYear !== sp.year) return false;
      if (sp.package && pkg.slug !== sp.package) return false;
      if (sp.duration && String(pkg.durationDays) !== sp.duration) return false;
      if (sp.priceRange === "under-700k" && pkg.price > 700000) return false;
      if (sp.priceRange === "700k-900k" && (pkg.price < 700000 || pkg.price > 900000)) return false;
      if (sp.priceRange === "900k-plus" && pkg.price < 900000) return false;
      return true;
    }
  );

  const hasActiveFilter = Boolean(sp.year || sp.package || sp.duration || sp.priceRange);

  return (
    <div className="bg-white">
      <PageHeroWithSearch
        locale={appLocale}
        pageConfig={pageConfig}
        activeService="hajj"
        catalog={catalog}
        showSearch={false}
        whatsappNumber={whatsappNumber}
        badgeOverride={appLocale === "bn" ? `হজ ${hajjYear}` : `HAJJ ${hajjYear}`}
        leftAction={{
          label: appLocale === "bn" ? "হজ প্রাক-নিবন্ধন করুন" : "Start Registration (NID / Passport)",
          href: "/hajj/register",
        }}
        rightAction={{
          label: appLocale === "bn" ? "কাস্টম হজ প্যাকেজ" : "Customize Hajj Package",
          href: "/hajj/customize",
        }}
      />

      {/* Dynamic Hajj Packages */}
      <section id="results" className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
              {appLocale === "bn" ? `হজ ${hajjYear} প্যাকেজ তালিকা` : `Hajj ${hajjYear} Offerings`}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B] sm:text-3xl">
              {appLocale === "bn" ? "হজ প্যাকেজসমূহ" : "Available Hajj Packages"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasActiveFilter && (
              <Link
                href={`/${appLocale}/hajj#results`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] px-3.5 py-2 text-xs font-bold text-[#0057D9] hover:bg-[#DBEAFE]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{appLocale === "bn" ? "সব প্যাকেজ দেখুন" : "Clear Filters"}</span>
              </Link>
            )}
            <Link
              href={`/${appLocale}/hajj/customize`}
              className="text-sm font-bold text-[#0057D9] hover:underline"
            >
              {appLocale === "bn" ? "পরিবার বা ভিআইপি কাস্টম কোটেশন →" : "Request Family / VIP Custom Quote →"}
            </Link>
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-10 text-center">
            <p className="text-sm font-medium text-[#64748B]">
              {appLocale === "bn"
                ? "আপনার নির্বাচিত ফিল্টার অনুযায়ী কোনো হজ প্যাকেজ পাওয়া যায়নি।"
                : "No published Hajj packages match your selected search filters."}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                href={`/${appLocale}/hajj#results`}
                className="rounded-xl bg-[#0057D9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#062B5B]"
              >
                {appLocale === "bn" ? "সকল হজ প্যাকেজ দেখুন" : "Show All Hajj Packages"}
              </Link>
              <Link
                href={`/${appLocale}/hajj/customize`}
                className="rounded-xl border border-[#0057D9] px-5 py-2.5 text-xs font-bold text-[#0057D9] hover:bg-[#EFF6FF]"
              >
                {appLocale === "bn" ? "কাস্টম প্যাকেজ অনুরোধ করুন" : "Request Custom Hajj Quote"}
              </Link>
            </div>
          </div>
        ) : (
          <StaggerGrid className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {filteredPackages.map((pkg: {
              _id: string;
              slug: string;
              title: { en: string; bn?: string };
              hajjYear: string;
              durationDays: number;
              makkahDistanceMeters: number;
              madinahDistanceMeters: number;
              hotelDistanceMakkahText?: { en: string; bn?: string };
              hotelDistanceMadinahText?: { en: string; bn?: string };
              flightsUpText?: { en: string; bn?: string };
              specialServicesSummary?: { en: string; bn?: string };
              tierBadge?: { en: string; bn?: string };
              tierColor?: string;
              hotelRating: number;
              airline: { en: string; bn?: string };
              mealPlan: { en: string; bn?: string };
              price: number;
              currency: string;
              coverImage?: string;
              isDemo?: boolean;
            }) => {
              const title = localizeField(pkg.title, appLocale);
              const tierBadge = localizeField(pkg.tierBadge, appLocale);
              const makkahDist = localizeField(pkg.hotelDistanceMakkahText, appLocale) || `${pkg.makkahDistanceMeters}m`;
              const madinahDist = localizeField(pkg.hotelDistanceMadinahText, appLocale) || `${pkg.madinahDistanceMeters}m`;
              const flightUp = localizeField(pkg.flightsUpText, appLocale) || localizeField(pkg.airline, appLocale);
              const specialSvc =
                localizeField(pkg.specialServicesSummary, appLocale) ||
                "Ziyarah + Guide + Da'ee + Workshop";

              const topBarClass =
                pkg.tierColor === "emerald"
                  ? "from-emerald-500 to-teal-600"
                  : pkg.tierColor === "purple"
                    ? "from-violet-600 to-purple-700"
                    : pkg.tierColor === "amber"
                      ? "from-amber-500 to-orange-600"
                      : "from-[#0057D9] to-[#2563EB]";

              return (
                <StaggerItem key={pkg._id}>
                  <div
                    data-testid={`hajj-card-${pkg.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#2563EB] hover:shadow-xl"
                  >
                    <div className={`h-1.5 w-full bg-gradient-to-r ${topBarClass}`} />

                    <Link
                      href={`/${appLocale}/hajj/${pkg.slug}`}
                      className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-[#0057D9]"
                    >
                      <div className="relative h-48 overflow-hidden bg-[#062B5B]">
                        <Image
                          src={pkg.coverImage || "/images/demo/hero-hajj.webp"}
                          alt={title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#062B5B]/75 to-transparent" />
                        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                          <Badge variant="navy">Hajj {pkg.hajjYear || hajjYear}</Badge>
                          {tierBadge && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0057D9] shadow-xs">
                              <Sparkles className="h-3 w-3" />
                              {tierBadge}
                            </span>
                          )}
                          {pkg.isDemo && <Badge variant="warning">Sample</Badge>}
                          {data.quotaAvailability && !data.quotaAvailability.isRegistrationOpen && (
                            <Badge variant="warning">
                              {appLocale === "bn" ? "কোটা পূর্ণ" : "Quota Full"}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-base font-extrabold leading-snug text-[#062B5B] transition-colors group-hover:text-[#0057D9]">
                          {title}
                        </h3>

                        <div className="mt-3.5 space-y-2 text-xs text-[#475569]">
                          <div className="flex items-start gap-2">
                            <Plane className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0057D9]" />
                            <span>
                              <strong>{appLocale === "bn" ? "সময়কাল ও ফ্লাইট:" : "Duration & Flight:"}</strong>{" "}
                              {pkg.durationDays} {appLocale === "bn" ? "দিন" : "Days"} • {flightUp}
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                            <span>
                              <strong>Makkah:</strong> {makkahDist}
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                            <span>
                              <strong>Madinah:</strong> {madinahDist}
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <Utensils className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                            <span className="line-clamp-2">
                              {pkg.hotelRating}-Star • {localizeField(pkg.mealPlan, appLocale)}
                            </span>
                          </div>
                          <div className="rounded-xl bg-[#EFF6FF] px-3 py-2 text-[11px] font-semibold text-[#062B5B]">
                            <Star className="mr-1 inline h-3 w-3 text-[#0057D9]" />
                            {specialSvc}
                          </div>
                        </div>

                        <div className="mt-auto pt-4">
                          <div className="flex items-baseline justify-between border-t border-[#E2E8F0] pt-3.5">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                              {appLocale === "bn" ? "শুরু মূল্য" : "Starts From"}
                            </span>
                            <span className="text-lg font-extrabold text-[#0057D9]">
                              {formatCurrency(pkg.price, pkg.currency, appLocale)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>

                    <div className="grid grid-cols-2 gap-2 px-5 pb-5">
                      <Link
                        href={`/${appLocale}/hajj/${pkg.slug}`}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#0057D9] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#062B5B]"
                      >
                        <span>{appLocale === "bn" ? "বিস্তারিত দেখুন" : "View Details"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <WhatsAppButton
                        phone={whatsappNumber}
                        message={`Assalamu Alaikum, I want details about ${title}`}
                        label="WhatsApp"
                        size="sm"
                      />
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </section>

      {/* 3-Step Registration Process */}
      <ScrollReveal>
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
                <div key={item.step} className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
                  <Badge variant="blue">{item.step}</Badge>
                  <h3 className="mt-3 text-lg font-bold text-[#062B5B]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#64748B]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Why Choose Us & Reviews */}
      <ScrollReveal>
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
                  <span className="text-xs font-bold uppercase tracking-wider">Hajj History &amp; Reviews</span>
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
      </ScrollReveal>
    </div>
  );
}
