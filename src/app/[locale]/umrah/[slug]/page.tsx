import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, XCircle, MapPin, Plane, Utensils, Gift } from "lucide-react";
import { connectDB } from "@/lib/db";
import { UmrahPackage } from "@/models/pilgrimage";
import { getSiteShellData, serializeDoc } from "@/lib/public-data";
import { formatCurrency, formatDate, localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { PackageActionButtons } from "@/components/shared/PackageActionButtons";

export const dynamic = "force-dynamic";

export default async function UmrahDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await connectDB();

  const [pkgDoc, shell] = await Promise.all([
    UmrahPackage.findOne({ slug, isPublished: true }).lean(),
    getSiteShellData(),
  ]);

  if (!pkgDoc) notFound();
  const pkg = serializeDoc(pkgDoc);
  const title = localizeField(pkg.title, appLocale);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";

  const included = (appLocale === "bn" && pkg.includedServices?.bn?.length ? pkg.includedServices.bn : pkg.includedServices?.en) || [];
  const excluded = (appLocale === "bn" && pkg.excludedServices?.bn?.length ? pkg.excludedServices.bn : pkg.excludedServices?.en) || [];

  return (
    <div className="bg-white py-10">
      <div className="mx-auto max-w-6xl px-4">
        <Link href={`/${appLocale}/umrah`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "সকল ওমরাহ প্যাকেজ" : "Back to Umrah Packages"}</span>
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="relative h-72 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#062B5B] sm:h-96">
              <Image
                src={pkg.coverImage || "/images/demo/hero-umrah.webp"}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
            </div>

            <div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="navy">{pkg.durationDays} {appLocale === "bn" ? "দিন" : "Days"}</Badge>
                <Badge variant="blue">{pkg.flightType === "direct" ? "Direct Flight" : "Transit Flight"}</Badge>
                {pkg.isDemo && <Badge variant="warning">Sample Reference</Badge>}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-[#062B5B] sm:text-4xl">{title}</h1>
            </div>

            <div className="grid gap-4 rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/50 p-6 sm:grid-cols-2">
              <div className="flex gap-3">
                <Plane className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div>
                  <div className="text-xs font-bold uppercase text-[#64748B]">Flight & Dates</div>
                  <div className="font-semibold">{localizeField(pkg.airline, appLocale)}</div>
                  <div className="text-xs text-[#64748B]">{localizeField(pkg.flightDetails, appLocale)}</div>
                  {pkg.departureDate && (
                    <div className="mt-1 text-xs text-[#0057D9]">
                      {formatDate(pkg.departureDate, appLocale)} {pkg.returnDate ? `– ${formatDate(pkg.returnDate, appLocale)}` : ""}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div>
                  <div className="text-xs font-bold uppercase text-[#64748B]">Makkah & Madinah Hotels</div>
                  <div className="text-sm font-semibold">{localizeField(pkg.makkahHotel, appLocale)}</div>
                  <div className="text-xs text-[#64748B]">{localizeField(pkg.madinahHotel, appLocale)}</div>
                  <div className="text-xs text-[#0057D9]">
                    Makkah: {pkg.makkahDistanceMeters}m • Madinah: {pkg.madinahDistanceMeters}m
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Utensils className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div>
                  <div className="text-xs font-bold uppercase text-[#64748B]">Food & Meals</div>
                  <div className="text-sm font-semibold">{localizeField(pkg.bengaliMealInfo, appLocale)}</div>
                  <div className="text-xs text-[#64748B]">
                    {[pkg.breakfastIncluded && "Breakfast", pkg.lunchIncluded && "Lunch", pkg.dinnerIncluded && "Dinner"]
                      .filter(Boolean)
                      .join(" • ")}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Gift className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div>
                  <div className="text-xs font-bold uppercase text-[#64748B]">Special Services</div>
                  <div className="text-xs text-[#0F172A]">
                    {[
                      pkg.umrahTraining && "Umrah Training",
                      pkg.cityTourZiyarah && "City Tour (Ziyarah)",
                      pkg.daeeGuide && "Da'ee Guide",
                      pkg.giftPack && "Shukran Umrah Gift Pack",
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E2E8F0] p-5">
                <h2 className="font-bold text-[#062B5B]">Included Services</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {included.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-[#E2E8F0] p-5">
                <h2 className="font-bold text-[#062B5B]">Excluded Services</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {excluded.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-[#64748B]">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {pkg.terms && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-slate-50 p-5 text-sm text-[#64748B]">
                <strong className="text-[#0F172A]">Terms:</strong> {localizeField(pkg.terms, appLocale)}
              </div>
            )}
          </div>

          <div>
            <div className="sticky top-28 space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-md">
              <div>
                <div className="text-xs font-semibold uppercase text-[#64748B]">
                  {appLocale === "bn" ? "প্যাকেজ মূল্য" : "Package Fare"}
                </div>
                <div className="mt-1 text-3xl font-extrabold text-[#0057D9]" data-testid="umrah-detail-price">
                  {formatCurrency(pkg.price, pkg.currency, appLocale)}
                </div>
                <div className="mt-1 text-xs font-medium text-emerald-700">
                  {pkg.availableCapacity} {appLocale === "bn" ? "আসন উপলব্ধ" : "available capacity"}
                </div>
              </div>

              <PackageActionButtons
                bookingType="umrah"
                itemId={pkg._id}
                itemSlug={pkg.slug}
                itemTitle={title}
                whatsappNumber={whatsappNumber}
                sourcePage={`/${appLocale}/umrah/${pkg.slug}`}
                locale={appLocale}
              />

              <div className="border-t border-[#E2E8F0] pt-4 text-xs">
                <Link href={`/${appLocale}/umrah/customize`} className="font-bold text-[#0057D9] hover:underline">
                  {appLocale === "bn" ? "নিজের মতো কাস্টম ওমরাহ তৈরি করুন →" : "Or Customize Your Own Umrah Plan →"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
