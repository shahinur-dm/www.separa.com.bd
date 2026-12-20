import type { Metadata } from "next";
import { connectDB } from "./db";
import { WebsiteSettings } from "@/models/site";

export interface ActiveFaviconConfig {
  customFaviconEnabled: boolean;
  faviconVersion: string;
}

const DEFAULT_FAVICON_CONFIG: ActiveFaviconConfig = {
  customFaviconEnabled: false,
  faviconVersion: "1",
};

/**
 * Safely resolves the active favicon mode and cache-busting version from WebsiteSettings.
 * Falls back cleanly to static brand defaults during build phases or offline contexts.
 */
export async function getSafeFaviconConfig(): Promise<ActiveFaviconConfig> {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return DEFAULT_FAVICON_CONFIG;
  }

  try {
    await connectDB();
    const doc = await WebsiteSettings.findOne({ key: "primary" })
      .select("customFaviconEnabled faviconVersion")
      .lean();

    if (!doc) {
      return DEFAULT_FAVICON_CONFIG;
    }

    return {
      customFaviconEnabled: Boolean(doc.customFaviconEnabled),
      faviconVersion: String(doc.faviconVersion || "1"),
    };
  } catch {
    return DEFAULT_FAVICON_CONFIG;
  }
}

export function buildFaviconMetadataFields(
  config: ActiveFaviconConfig
): Pick<Metadata, "icons" | "manifest"> {
  const v = encodeURIComponent(config.faviconVersion || "1");
  const prefix = config.customFaviconEnabled ? "/api/favicon" : "";

  return {
    icons: {
      icon: [
        { url: `${prefix}/favicon.ico?v=${v}`, sizes: "any" },
        { url: `${prefix}/favicon-16x16.png?v=${v}`, sizes: "16x16", type: "image/png" },
        { url: `${prefix}/favicon-32x32.png?v=${v}`, sizes: "32x32", type: "image/png" },
        { url: `${prefix}/favicon-48x48.png?v=${v}`, sizes: "48x48", type: "image/png" },
        { url: `${prefix}/icon-192x192.png?v=${v}`, sizes: "192x192", type: "image/png" },
      ],
      shortcut: [`${prefix}/favicon.ico?v=${v}`],
      apple: [
        {
          url: `${prefix}/apple-touch-icon.png?v=${v}`,
          sizes: "180x180",
          type: "image/png",
        },
      ],
    },
    manifest: `/api/favicon/site.webmanifest?v=${v}`,
  };
}

export function buildWebManifestPayload(config: ActiveFaviconConfig) {
  const v = encodeURIComponent(config.faviconVersion || "1");
  const prefix = config.customFaviconEnabled ? "/api/favicon" : "";

  return {
    name: "Shukran Air International & SEPARA Overseas",
    short_name: "Shukran & SEPARA",
    description:
      "Hajj 2028, Umrah Packages, Visa Information, Air Ticket Special Fares, Tour Packages & Medical Support.",
    start_url: "/en",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#0057D9",
    icons: [
      {
        src: `${prefix}/icon-192x192.png?v=${v}`,
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: `${prefix}/icon-512x512.png?v=${v}`,
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };
}
