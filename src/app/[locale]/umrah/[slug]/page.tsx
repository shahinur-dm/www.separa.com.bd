import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UmrahPackage } from "@/models/pilgrimage";
import { ensureConnectedAndSeeded, getSiteShellData, serializeDoc } from "@/lib/public-data";
import { buildLocalizedMetadata } from "@/lib/seo";
import { localizeField, type AppLocale } from "@/lib/utils";
import {
  PackageLandingTemplate,
  type PackageLandingItem,
  type RelatedPackageSummary,
} from "@/components/pilgrimage/PackageLandingTemplate";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await ensureConnectedAndSeeded();
  const pkgDoc = await UmrahPackage.findOne({ slug, isPublished: true }).lean();
  if (!pkgDoc) {
    return { title: "Umrah Package Not Found", robots: { index: false, follow: false } };
  }
  const title = localizeField(pkgDoc.title, appLocale);
  const subtitle =
    localizeField(pkgDoc.tierSubtitle, appLocale) ||
    `${pkgDoc.durationDays}-Day Umrah package with Saudi Airlines / US-Bangla flights, Ziyarah & Da'ee support.`;
  return buildLocalizedMetadata({
    locale: appLocale,
    path: `/umrah/${pkgDoc.slug}`,
    title: `${title} | Shukran Air International`,
    description: subtitle,
    ogImage: pkgDoc.coverImage || "/images/demo/hero-umrah.webp",
  });
}

export default async function UmrahDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await ensureConnectedAndSeeded();

  const [pkgDoc, relatedDocs, shell] = await Promise.all([
    UmrahPackage.findOne({ slug, isPublished: true }).lean(),
    UmrahPackage.find({ slug: { $ne: slug }, isPublished: true })
      .sort({ isFeatured: -1, displayOrder: 1 })
      .limit(3)
      .select("title slug durationDays price standardPrice currency coverImage tierBadge tierColor")
      .lean(),
    getSiteShellData(),
  ]);

  if (!pkgDoc) notFound();

  const pkg = serializeDoc(pkgDoc) as unknown as PackageLandingItem;
  const related = serializeDoc(relatedDocs) as unknown as RelatedPackageSummary[];

  return (
    <PackageLandingTemplate
      type="umrah"
      pkg={pkg}
      related={related}
      locale={appLocale}
      whatsappNumber={shell.settings?.whatsappNumber || "+8801805051199"}
      hotline={shell.settings?.hotline || "+880 1805-051199"}
    />
  );
}
