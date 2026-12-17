import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, XCircle, MapPin, Plane, Building2, Utensils, Bus } from "lucide-react";
import { connectDB } from "@/lib/db";
import { HajjPackage } from "@/models/pilgrimage";
import { getSiteShellData, serializeDoc } from "@/lib/public-data";
import { formatCurrency, formatDate, localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { PackageActionButtons } from "@/components/shared/PackageActionButtons";

export const dynamic = "force-dynamic";

export default async function HajjDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await connectDB();

  const [pkgDoc, shell] = await Promise.all([
    HajjPackage.findOne({ slug, isPublished: true }).lean(),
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
        <Link
          href={`/${appLocale}/hajj`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "সব হজ প্যাকেজ" : "Back to Hajj Packages"}</span>
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="relative h-72 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#062B5B] sm:h-96">
              <Image
                src={pkg.coverImage || "/images/demo/hero-hajj.webp"}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
            </div>

            <div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="navy">Hajj {pkg.hajjYear}</Badge>
                <Badge variant="blue">{pkg.durationDays} {appLocale === "bn" ? "দিন" : "Days"}</Badge>
                {pkg.isDemo && <Badge variant="warning">Demonstration Package</Badge>}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-[#062B5B] sm:text-4xl">{title}</h1>
            </div>

            {/* Key Specifications Grid */}
            <div className="grid gap-4 rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/50 p-6 sm:grid-cols-2">
              <div className="flex gap-3">
                <Plane className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div>
                  <div className="text-xs font-bold uppercase text-[#64748B]">Airline & Flight</div>
                  <div className="font-semibold text-[#0F172A]">{localizeField(pkg.airline, appLocale)}</div>
                  <div className="text-xs text-[#64748B]">{localizeField(pkg.flightDetails, appLocale)}</div>
                  {pkg.departureDate && (
                    <div className="mt-1 text-xs text-[#0057D9]">
                      {formatDate(pkg.departureDate, appLocale)} – {formatDate(pkg.returnDate, appLocale)}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <Building2 className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div>
                  <div className="text-xs font-bold uppercase text-[#64748B]">Hotels & Rating</div>
                  <div className="font-semibold text-[#0F172A]">{localizeField(pkg.makkahHotel, appLocale)}</div>
                  <div className="text-xs text-[#64748B]">{localizeField(pkg.madinahHotel, appLocale)}</div>
                  <div className="text-xs text-[#0057D9]">{pkg.hotelRating}-Star • {localizeField(pkg.roomSharing, appLocale)}</div>
                </div>
              </div>

              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div>
                  <div className="text-xs font-bold uppercase text-[#64748B]">Haram Distance</div>
                  <div className="text-sm font-semibold text-[#0F172A]">Makkah: {pkg.makkahDistanceMeters}m</div>
                  <div className="text-sm font-semibold text-[#0F172A]">Madinah: {pkg.madinahDistanceMeters}m</div>
                </div>
              </div>

              <div className="flex gap-3">
                <Utensils className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div>
                  <div className="text-xs font-bold uppercase text-[#64748B]">Meals & Transport</div>
                  <div className="text-sm font-semibold text-[#0F172A]">{localizeField(pkg.mealPlan, appLocale)}</div>
                  <div className="flex items-center gap-1 text-xs text-[#64748B]">
                    <Bus className="h-3.5 w-3.5" />
                    <span>{localizeField(pkg.transportation, appLocale)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Included / Excluded */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E2E8F0] p-5">
                <h2 className="font-bold text-[#062B5B]">
                  {appLocale === "bn" ? "অন্তর্ভুক্ত সেবাসমূহ" : "Included Services"}
                </h2>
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
                <h2 className="font-bold text-[#062B5B]">
                  {appLocale === "bn" ? "অন্তর্ভুক্ত নয়" : "Excluded Services"}
                </h2>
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
                <strong className="text-[#0F172A]">Terms & Conditions:</strong> {localizeField(pkg.terms, appLocale)}
              </div>
            )}
          </div>

          {/* Sticky Booking Sidebar */}
          <div>
            <div className="sticky top-28 space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-md">
              <div>
                <div className="text-xs font-semibold uppercase text-[#64748B]">
                  {appLocale === "bn" ? "মোট প্যাকেজ মূল্য" : "Total Package Fee"}
                </div>
                <div className="mt-1 text-3xl font-extrabold text-[#0057D9]">
                  {formatCurrency(pkg.price, pkg.currency, appLocale)}
                </div>
                <div className="mt-1 text-xs font-medium text-emerald-700">
                  {localizeField(pkg.availabilityText, appLocale)} ({pkg.availableSeats} seats)
                </div>
              </div>

              <PackageActionButtons
                bookingType="hajj"
                itemId={pkg._id}
                itemSlug={pkg.slug}
                itemTitle={title}
                whatsappNumber={whatsappNumber}
                sourcePage={`/${appLocale}/hajj/${pkg.slug}`}
                locale={appLocale}
              />

              <div className="border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
                <Link href={`/${appLocale}/hajj/customize`} className="font-bold text-[#0057D9] hover:underline">
                  {appLocale === "bn" ? "কাস্টম কোটেশনের জন্য আবেদন করুন →" : "Request Custom Quote →"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
