import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, XCircle, MapPin, Calendar, Building2, Utensils } from "lucide-react";
import { connectDB } from "@/lib/db";
import { TourPackage } from "@/models/travel";
import { getSiteShellData, serializeDoc } from "@/lib/public-data";
import { formatCurrency, localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { PackageActionButtons } from "@/components/shared/PackageActionButtons";

export const dynamic = "force-dynamic";

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await connectDB();

  const [tourDoc, shell] = await Promise.all([
    TourPackage.findOne({ slug, isPublished: true }).lean(),
    getSiteShellData(),
  ]);
  if (!tourDoc) notFound();

  const tour = serializeDoc(tourDoc);
  const related = serializeDoc(
    await TourPackage.find({ isPublished: true, category: tour.category, _id: { $ne: tour._id } })
      .limit(3)
      .lean()
  );

  const title = localizeField(tour.title, appLocale);
  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const included =
    (appLocale === "bn" && tour.includedServices?.bn?.length ? tour.includedServices.bn : tour.includedServices?.en) || [];
  const excluded =
    (appLocale === "bn" && tour.excludedServices?.bn?.length ? tour.excludedServices.bn : tour.excludedServices?.en) || [];

  return (
    <div className="bg-white py-10">
      <div className="mx-auto max-w-6xl px-4">
        <Link href={`/${appLocale}/tours`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "সকল ট্যুর প্যাকেজ" : "Back to Tour Packages"}</span>
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="relative h-72 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#062B5B] sm:h-96">
              <Image
                src={tour.coverImage || "/images/demo/hero-tours.webp"}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
            </div>

            <div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="navy">{tour.category === "domestic" ? "Domestic Tour" : "International Tour"}</Badge>
                <Badge variant="blue">{tour.route}</Badge>
                {tour.isDemo && <Badge variant="warning">Sample Rate</Badge>}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-[#062B5B] sm:text-4xl">{title}</h1>
            </div>

            <div className="grid gap-4 rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/50 p-6 sm:grid-cols-2">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div className="text-sm">
                  <div className="text-xs font-bold uppercase text-[#64748B]">Destination</div>
                  <div className="font-semibold">{localizeField(tour.destination, appLocale)}</div>
                </div>
              </div>
              <div className="flex gap-3">
                <Calendar className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div className="text-sm">
                  <div className="text-xs font-bold uppercase text-[#64748B]">Duration</div>
                  <div className="font-semibold">{localizeField(tour.duration, appLocale)}</div>
                </div>
              </div>
              <div className="flex gap-3">
                <Building2 className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div className="text-sm">
                  <div className="text-xs font-bold uppercase text-[#64748B]">Hotel &amp; Transport</div>
                  <div className="font-semibold">{localizeField(tour.hotelDetails, appLocale)}</div>
                  <div className="text-xs text-[#64748B]">{tour.hotelRating}-Star • {tour.transportationType.toUpperCase()}</div>
                </div>
              </div>
              <div className="flex gap-3">
                <Utensils className="mt-0.5 h-5 w-5 text-[#0057D9]" />
                <div className="text-sm">
                  <div className="text-xs font-bold uppercase text-[#64748B]">Meals &amp; Sightseeing</div>
                  <div className="font-semibold">{localizeField(tour.mealPlan, appLocale)}</div>
                  <div className="text-xs text-[#64748B]">{localizeField(tour.sightseeing, appLocale)}</div>
                </div>
              </div>
            </div>

            {/* Day-by-Day Itinerary */}
            {tour.itinerary?.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-[#062B5B]">
                  {appLocale === "bn" ? "দিনভিত্তিক ভ্রমণ সূচি" : "Day-by-Day Itinerary"}
                </h2>
                {tour.itinerary.map((d: { day: number; title: { en: string; bn?: string }; description: { en: string; bn?: string } }) => (
                  <div key={d.day} className="rounded-xl border border-[#E2E8F0] p-4">
                    <div className="text-xs font-bold text-[#0057D9]">Day {d.day}</div>
                    <h3 className="font-bold text-[#0F172A]">{localizeField(d.title, appLocale)}</h3>
                    <p className="mt-1 text-sm text-[#64748B]">{localizeField(d.description, appLocale)}</p>
                  </div>
                ))}
              </div>
            )}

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
          </div>

          <div>
            <div className="sticky top-28 space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-md">
              <div>
                <div className="text-xs font-semibold uppercase text-[#64748B]">Package Rate</div>
                <div className="mt-1 text-3xl font-extrabold text-[#0057D9]">
                  {formatCurrency(tour.price, tour.currency, appLocale)}
                </div>
                {tour.bookingConditions && (
                  <p className="mt-2 text-xs text-[#64748B]">{localizeField(tour.bookingConditions, appLocale)}</p>
                )}
              </div>

              <PackageActionButtons
                bookingType="tour"
                itemId={tour._id}
                itemSlug={tour.slug}
                itemTitle={title}
                whatsappNumber={whatsappNumber}
                sourcePage={`/${appLocale}/tours/${tour.slug}`}
                locale={appLocale}
              />
            </div>
          </div>
        </div>

        {/* Related Packages */}
        {related.length > 0 && (
          <div className="mt-14 border-t border-[#E2E8F0] pt-10">
            <h2 className="mb-6 text-xl font-extrabold text-[#062B5B]">Related Tour Packages</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((r: { _id: string; slug: string; title: { en: string; bn?: string }; price: number; currency: string; coverImage?: string }) => (
                <Link
                  key={r._id}
                  href={`/${appLocale}/tours/${r.slug}`}
                  className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-shadow hover:shadow-md"
                >
                  <div className="relative h-40 overflow-hidden bg-[#062B5B]">
                    <Image
                      src={r.coverImage || "/images/demo/hero-tours.webp"}
                      alt={localizeField(r.title, appLocale)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#062B5B]">{localizeField(r.title, appLocale)}</h3>
                    <div className="mt-2 font-extrabold text-[#0057D9]">{formatCurrency(r.price, r.currency, appLocale)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
