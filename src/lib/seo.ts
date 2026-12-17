import type { Metadata } from "next";
import { getEnv } from "@/lib/env";
import type { AppLocale } from "./utils";

export function buildLocalizedMetadata(params: {
  locale: AppLocale;
  path: string;
  title: string;
  description: string;
  ogImage?: string;
}): Metadata {
  const { siteUrl, siteName } = getEnv();
  const normalizedPath = params.path === "/" ? "" : params.path;
  const canonical = `${siteUrl}/${params.locale}${normalizedPath}`;
  const ogImg = params.ogImage
    ? params.ogImage.startsWith("http")
      ? params.ogImage
      : `${siteUrl}${params.ogImage}`
    : `${siteUrl}/images/brand/shukran-separa-logo.png`;

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical,
      languages: {
        en: `${siteUrl}/en${normalizedPath}`,
        bn: `${siteUrl}/bn${normalizedPath}`,
        "x-default": `${siteUrl}/en${normalizedPath}`,
      },
    },
    openGraph: {
      type: "website",
      locale: params.locale === "bn" ? "bn_BD" : "en_US",
      url: canonical,
      siteName,
      title: params.title,
      description: params.description,
      images: [{ url: ogImg }],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [ogImg],
    },
  };
}

export function buildTravelAgencyJsonLd(params: {
  name: string;
  address: string;
  telephone: string;
  email: string;
}) {
  const { siteUrl } = getEnv();
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: params.name,
    url: siteUrl,
    logo: `${siteUrl}/images/brand/shukran-separa-logo.png`,
    telephone: params.telephone,
    email: params.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: params.address,
      addressLocality: "Purana Paltan, Dhaka",
      postalCode: "1000",
      addressCountry: "BD",
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
