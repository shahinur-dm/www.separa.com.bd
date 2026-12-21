import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/env";
import { connectDB } from "@/lib/db";
import { HajjPackage, UmrahPackage } from "@/models/pilgrimage";
import { TourPackage } from "@/models/travel";
import { OverseasJob } from "@/models/overseas";
import { Blog } from "@/models/blog";

export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "",
  "/hajj",
  "/hajj/customize",
  "/hajj/register",
  "/hajj/history",
  "/umrah",
  "/umrah/customize",
  "/umrah/reviews",
  "/visa",
  "/visa/verification",
  "/visa/help-desk",
  "/visa/success-history",
  "/visa/corporate-clients",
  "/air-tickets",
  "/tours",
  "/medical-support",
  "/blog",
  "/company",
  "/company/management",
  "/company/gallery",
  "/company/videos",
  "/contact",
  "/policies",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl } = getEnv();
  const entries: MetadataRoute.Sitemap = [];
  const now = new Date();

  for (const p of STATIC_PATHS) {
    for (const locale of ["en", "bn"]) {
      entries.push({
        url: `${siteUrl}/${locale}${p}`,
        lastModified: now,
        changeFrequency: p === "" ? "daily" : "weekly",
        priority: p === "" ? 1.0 : 0.8,
        alternates: {
          languages: {
            en: `${siteUrl}/en${p}`,
            bn: `${siteUrl}/bn${p}`,
          },
        },
      });
    }
  }

  try {
    await connectDB();
    const [hajj, umrah, tours, jobs, blogs] = await Promise.all([
      HajjPackage.find({ isPublished: true }).select("slug updatedAt").lean(),
      UmrahPackage.find({ isPublished: true }).select("slug updatedAt").lean(),
      TourPackage.find({ isPublished: true }).select("slug updatedAt").lean(),
      OverseasJob.find({ isPublished: true, isActive: true }).select("slug updatedAt").lean(),
      Blog.find({ status: "published" }).select("slug updatedAt publishedAt").lean(),
    ]);

    const addDynamic = (prefix: string, items: Array<{ slug: string; updatedAt?: Date; publishedAt?: Date }>) => {
      for (const item of items) {
        for (const locale of ["en", "bn"]) {
          entries.push({
            url: `${siteUrl}/${locale}${prefix}/${item.slug}`,
            lastModified: item.updatedAt || item.publishedAt || now,
            changeFrequency: "weekly",
            priority: 0.75,
            alternates: {
              languages: {
                en: `${siteUrl}/en${prefix}/${item.slug}`,
                bn: `${siteUrl}/bn${prefix}/${item.slug}`,
              },
            },
          });
        }
      }
    };

    addDynamic("/hajj", hajj);
    addDynamic("/umrah", umrah);
    addDynamic("/tours", tours);
    addDynamic("/visa/jobs", jobs);
    addDynamic("/blog", blogs);
  } catch {
    // Fallback to static paths if DB unavailable during build
  }

  return entries;
}
