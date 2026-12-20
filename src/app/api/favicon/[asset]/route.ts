import fs from "fs/promises";
import path from "path";
import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { FaviconBundle } from "@/models/site";
import { getSafeFaviconConfig, buildWebManifestPayload } from "@/lib/favicon-config";
import { requireAdminApi } from "@/lib/auth/session";
import type { FaviconAssetName } from "@/lib/storage/favicon";

const CONTENT_TYPES: Record<FaviconAssetName, string> = {
  "favicon.ico": "image/x-icon",
  "favicon-16x16.png": "image/png",
  "favicon-32x32.png": "image/png",
  "favicon-48x48.png": "image/png",
  "apple-touch-icon.png": "image/png",
  "icon-192x192.png": "image/png",
  "icon-512x512.png": "image/png",
};

const VALID_ASSETS = new Set<string>(Object.keys(CONTENT_TYPES));

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ asset: string }> }
) {
  const { asset } = await context.params;

  if (asset === "site.webmanifest") {
    const config = await getSafeFaviconConfig();
    const manifest = buildWebManifestPayload(config);
    return new NextResponse(JSON.stringify(manifest, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/manifest+json; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  if (!VALID_ASSETS.has(asset)) {
    return NextResponse.json({ error: "Favicon asset not found" }, { status: 404 });
  }

  const assetKey = asset as FaviconAssetName;
  const scope = request.nextUrl.searchParams.get("scope");
  const versionParam = request.nextUrl.searchParams.get("v");

  if (scope === "draft") {
    const auth = await requireAdminApi("view");
    if (!auth.ok) return auth.response;

    await connectDB();
    const draft = await FaviconBundle.findOne({ key: "draft" }).lean();
    const raw = draft?.assets?.[assetKey];
    if (!raw) {
      return NextResponse.json({ error: "Draft favicon not found" }, { status: 404 });
    }
    const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw as unknown as Uint8Array);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": CONTENT_TYPES[assetKey],
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const config = await getSafeFaviconConfig();
  if (config.customFaviconEnabled) {
    try {
      await connectDB();
      const published = await FaviconBundle.findOne({ key: "published" }).lean();
      const raw = published?.assets?.[assetKey];
      if (raw) {
        const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw as unknown as Uint8Array);
        const isVersionMatched = Boolean(versionParam && versionParam === config.faviconVersion);
        return new NextResponse(new Uint8Array(buf), {
          status: 200,
          headers: {
            "Content-Type": CONTENT_TYPES[assetKey],
            "Cache-Control": isVersionMatched
              ? "public, max-age=31536000, immutable"
              : "public, max-age=0, must-revalidate",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    } catch {
      // Fall through cleanly to default public asset
    }
  }

  try {
    const staticBuf = await fs.readFile(path.resolve(process.cwd(), "public", assetKey));
    const isVersionMatched = Boolean(versionParam && versionParam === config.faviconVersion);
    return new NextResponse(new Uint8Array(staticBuf), {
      status: 200,
      headers: {
        "Content-Type": CONTENT_TYPES[assetKey],
        "Cache-Control": isVersionMatched
          ? "public, max-age=31536000, immutable"
          : "public, max-age=0, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Default favicon asset missing" }, { status: 404 });
  }
}
