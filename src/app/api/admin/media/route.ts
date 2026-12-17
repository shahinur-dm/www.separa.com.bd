import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { MediaAsset } from "@/models/engagement";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { processAndStoreImage } from "@/lib/storage/media";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await connectDB();
  const albumId = request.nextUrl.searchParams.get("albumId");
  const q = (request.nextUrl.searchParams.get("q") || "").trim();

  const filter: Record<string, unknown> = {};
  if (albumId) filter.albumId = albumId;
  if (q) {
    filter.$or = [
      { originalName: { $regex: q, $options: "i" } },
      { "caption.en": { $regex: q, $options: "i" } },
      { "altText.en": { $regex: q, $options: "i" } },
    ];
  }

  const assets = await MediaAsset.find(filter).sort({ displayOrder: 1, createdAt: -1 }).limit(200).lean();
  return NextResponse.json({ items: assets });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("create");
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length === 0) {
      const single = formData.get("file");
      if (single instanceof File && single.size > 0) files.push(single);
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "No image files provided" }, { status: 400 });
    }

    const albumIdRaw = String(formData.get("albumId") || "");
    const captionEn = String(formData.get("captionEn") || "");
    const captionBn = String(formData.get("captionBn") || "");
    const altEn = String(formData.get("altEn") || "");
    const altBn = String(formData.get("altBn") || "");

    await connectDB();
    const createdAssets = [];
    const maxOrderDoc = await MediaAsset.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean();
    let nextOrder = (maxOrderDoc?.displayOrder || 0) + 1;

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const processed = await processAndStoreImage(buffer, file.name, file.type);

      const asset = await MediaAsset.create({
        ...processed,
        albumId: albumIdRaw && albumIdRaw.length === 24 ? albumIdRaw : null,
        caption: { en: captionEn, bn: captionBn },
        altText: { en: altEn || file.name.replace(/\.[^.]+$/, ""), bn: altBn },
        displayOrder: nextOrder++,
      });
      createdAssets.push(asset);
    }

    await logAdminActivity({
      admin: auth.admin,
      action: "UPLOAD_MEDIA",
      module: "media-library",
      summary: `Uploaded ${createdAssets.length} optimized image(s)`,
      ipAddress: auth.ip,
    });

    return NextResponse.json({ items: createdAssets }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
