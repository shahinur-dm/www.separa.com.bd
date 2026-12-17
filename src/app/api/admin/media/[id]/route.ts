import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  MediaAsset,
  GalleryAlbum,
  Banner,
  Service,
  HajjPackage,
  UmrahPackage,
  TourPackage,
  TeamMember,
} from "@/models";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { processAndStoreImage, removeStoredMediaFiles } from "@/lib/storage/media";
import { sanitizeObject } from "@/lib/security/crypto";

async function findMediaReferences(url: string): Promise<string[]> {
  if (!url) return [];
  const refs: string[] = [];
  const [b, s, h, u, t, tm, ga] = await Promise.all([
    Banner.countDocuments({ $or: [{ desktopImage: url }, { mobileImage: url }] }),
    Service.countDocuments({ imageUrl: url }),
    HajjPackage.countDocuments({ $or: [{ coverImage: url }, { galleryImages: url }] }),
    UmrahPackage.countDocuments({ $or: [{ coverImage: url }, { galleryImages: url }] }),
    TourPackage.countDocuments({ $or: [{ coverImage: url }, { galleryImages: url }] }),
    TeamMember.countDocuments({ photoUrl: url }),
    GalleryAlbum.countDocuments({ coverImage: url }),
  ]);
  if (b > 0) refs.push("Banners");
  if (s > 0) refs.push("Services");
  if (h > 0) refs.push("Hajj Packages");
  if (u > 0) refs.push("Umrah Packages");
  if (t > 0) refs.push("Tour Packages");
  if (tm > 0) refs.push("Management Board");
  if (ga > 0) refs.push("Gallery Albums");
  return refs;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("edit");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await connectDB();
  const existing = await MediaAsset.findById(id);
  if (!existing) return NextResponse.json({ error: "Media asset not found" }, { status: 404 });

  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");
    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const processed = await processAndStoreImage(buffer, file.name, file.type);
      await removeStoredMediaFiles([existing.url, existing.webpUrl, existing.avifUrl, existing.thumbnailUrl]);
      Object.assign(existing, processed);
      await existing.save();
      await logAdminActivity({
        admin: auth.admin,
        action: "REPLACE_MEDIA",
        module: "media-library",
        targetId: id,
        summary: `Replaced media asset ${existing.originalName}`,
        ipAddress: auth.ip,
      });
      return NextResponse.json({ item: existing });
    }
  }

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const clean = sanitizeObject(raw as Record<string, unknown>);
  if ("caption" in clean) existing.caption = clean.caption as { en: string; bn: string };
  if ("altText" in clean) existing.altText = clean.altText as { en: string; bn: string };
  if ("displayOrder" in clean) existing.displayOrder = Number(clean.displayOrder) || 0;
  if ("albumId" in clean) existing.albumId = clean.albumId ? (clean.albumId as never) : null;

  await existing.save();
  return NextResponse.json({ item: existing });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("delete");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await connectDB();
  const asset = await MediaAsset.findById(id);
  if (!asset) return NextResponse.json({ error: "Media asset not found" }, { status: 404 });

  const force = request.nextUrl.searchParams.get("force") === "true";
  const refs = await findMediaReferences(asset.url);
  if (refs.length > 0 && !force) {
    return NextResponse.json(
      {
        error: `Image is currently referenced by: ${refs.join(", ")}. Unlink it first or confirm forced deletion.`,
        references: refs,
      },
      { status: 409 }
    );
  }

  await removeStoredMediaFiles([asset.url, asset.webpUrl, asset.avifUrl, asset.thumbnailUrl]);
  await asset.deleteOne();

  await logAdminActivity({
    admin: auth.admin,
    action: "DELETE_MEDIA",
    module: "media-library",
    targetId: id,
    summary: `Deleted media asset ${asset.originalName}`,
    ipAddress: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
