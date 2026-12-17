import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = getEnv();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/en", "/bn"],
        disallow: ["/admin", "/admin/", "/api/", "/storage/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
