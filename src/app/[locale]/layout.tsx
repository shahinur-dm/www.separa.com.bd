import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { getSeoForRoute, getSiteShellData } from "@/lib/public-data";
import { buildLocalizedMetadata, buildTravelAgencyJsonLd } from "@/lib/seo";
import { localizeField, type AppLocale } from "@/lib/utils";
import { IntroLoader } from "@/components/layout/IntroLoader";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { FooterQuickLinks } from "@/components/layout/FooterQuickLinks";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const seo = await getSeoForRoute("home").catch(() => null);
  const title = localizeField(
    seo?.metaTitle,
    appLocale,
    appLocale === "bn"
      ? "শুকরান এয়ার ইন্টারন্যাশনাল ও সিপারা ওভারসিজ"
      : "Shukran Air International & SEPARA Overseas"
  );
  const description = localizeField(
    seo?.metaDescription,
    appLocale,
    appLocale === "bn"
      ? "হজ ২০২৮, ওমরাহ প্যাকেজ, প্রবাসী স্পেশাল এয়ার টিকেট, বিদেশে চাকরি ও গামকা মেডিকেল সাপোর্ট।"
      : "Trusted travel, Hajj 2028, Umrah packages, Expat Special Air Fares, Overseas Recruitment & GAMCA Medical Support."
  );
  return buildLocalizedMetadata({
    locale: appLocale,
    path: "/",
    title,
    description,
    ogImage: seo?.ogImage,
  });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as AppLocale)) {
    notFound();
  }
  const appLocale = locale as AppLocale;
  const [messages, shell] = await Promise.all([getMessages(), getSiteShellData()]);
  const settings = shell.settings;
  const navigation = shell.navigation || [];
  const footerQuickLinks = shell.footerQuickLinks || [];

  const shukranLogoUrl = settings?.shukranLogoUrl || "/images/brand/shukran-logo.png";
  const shukranLogoAlt = localizeField(
    settings?.shukranLogoAlt,
    appLocale,
    appLocale === "bn" ? "শুকরান এয়ার ইন্টারন্যাশনাল" : "Shukran Air International"
  );
  const separaLogoUrl = settings?.separaLogoUrl || "/images/brand/separa-logo.png";
  const separaLogoAlt = localizeField(
    settings?.separaLogoAlt,
    appLocale,
    appLocale === "bn" ? "সিপারা ওভারসিজ (RL-2445)" : "SEPARA Overseas (RL-2445)"
  );

  const companyName = localizeField(
    settings?.companyName,
    appLocale,
    "Shukran Air International & SEPARA Overseas"
  );
  const address = localizeField(
    settings?.headOfficeAddress,
    appLocale,
    "55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000, Bangladesh."
  );
  const whatsappDefaultMsg = localizeField(
    settings?.whatsappDefaultMessage,
    appLocale,
    "Assalamu Alaikum, I would like travel & recruitment details."
  );

  const agencyJsonLd = buildTravelAgencyJsonLd({
    name: companyName,
    address,
    telephone: settings?.hotline || "+880 1805-051199",
    email: settings?.email || "info@separa.com.bd",
  });

  return (
    <NextIntlClientProvider messages={messages}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(agencyJsonLd) }}
      />
      <div lang={appLocale} className={appLocale === "bn" ? "font-bn" : "font-en"}>
        <IntroLoader
          logoUrl={settings?.logoUrl || "/images/brand/shukran-separa-logo.png"}
          enabled={settings?.introLoaderEnabled ?? true}
          maxDurationMs={settings?.introLoaderMaxMs ?? 600}
        />

        <SiteHeader
          locale={appLocale}
          logoUrl={settings?.logoUrl || "/images/brand/shukran-separa-logo.png"}
          shukranLogoUrl={shukranLogoUrl}
          shukranLogoAlt={shukranLogoAlt}
          separaLogoUrl={separaLogoUrl}
          separaLogoAlt={separaLogoAlt}
          hotline={settings?.hotline || "+880 1805-051199"}
          whatsappNumber={settings?.whatsappNumber || "+8801805051199"}
          whatsappLabel={localizeField(
            settings?.whatsappButtonLabel,
            appLocale,
            appLocale === "bn" ? "হোয়াটসঅ্যাপ" : "WhatsApp"
          )}
          address={address}
          whatsappDefaultMsg={whatsappDefaultMsg}
          navItems={navigation}
        />

        <main className="min-h-[70vh]">{children}</main>

        <FooterQuickLinks
          locale={appLocale}
          links={footerQuickLinks}
          whatsappNumber={settings?.whatsappNumber || "+8801805051199"}
        />

        <SiteFooter
          locale={appLocale}
          logoUrl={settings?.logoUrl || "/images/brand/shukran-separa-logo.png"}
          shukranLogoUrl={shukranLogoUrl}
          shukranLogoAlt={shukranLogoAlt}
          separaLogoUrl={separaLogoUrl}
          separaLogoAlt={separaLogoAlt}
          companyName={companyName}
          address={address}
          hotline={settings?.hotline || "+880 1805-051199"}
          whatsappNumber={settings?.whatsappNumber || "+8801805051199"}
          email={settings?.email || "info@separa.com.bd"}
          mapEmbedUrl={settings?.googleMapEmbedUrl || ""}
          mapDirectionsUrl={settings?.googleMapDirectionsUrl || ""}
          routeVideoUrl={settings?.officeRouteVideoUrl || ""}
          facebookUrl={settings?.facebookUrl || ""}
          youtubeUrl={settings?.youtubeUrl || ""}
          disclaimer={localizeField(settings?.footerDisclaimer, appLocale, "")}
          copyright={localizeField(settings?.copyrightText, appLocale, "")}
        />

        <FloatingWhatsApp
          whatsappNumber={settings?.whatsappNumber || "+8801805051199"}
          defaultMessage={whatsappDefaultMsg}
          label={appLocale === "bn" ? "হোয়াটসঅ্যাপ চ্যাট" : "WhatsApp Chat"}
        />
      </div>
    </NextIntlClientProvider>
  );
}
