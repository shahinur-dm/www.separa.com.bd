import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { FaviconBundle, WebsiteSettings } from "@/models/site";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { generateFaviconBundle } from "@/lib/storage/favicon";
import { triggerRevalidate } from "@/lib/api/admin-resources";

function revalidateAllFaviconLayouts() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside request context
  }
  triggerRevalidate([
    "/",
    "/en",
    "/bn",
    "/admin",
    "/admin/login",
    "/en/hajj",
    "/bn/hajj",
    "/en/contact",
    "/bn/contact",
  ]);
}

export async function GET() {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await connectDB();
  const [settings, draft, published] = await Promise.all([
    WebsiteSettings.findOne({ key: "primary" })
      .select("customFaviconEnabled faviconVersion")
      .lean(),
    FaviconBundle.findOne({ key: "draft" }).select("version sourceName createdAt").lean(),
    FaviconBundle.findOne({ key: "published" }).select("version sourceName updatedAt").lean(),
  ]);

  return NextResponse.json({
    customFaviconEnabled: Boolean(settings?.customFaviconEnabled),
    faviconVersion: String(settings?.faviconVersion || "1"),
    publishedSourceName: published?.sourceName || null,
    hasDraft: Boolean(draft),
    draftVersion: draft?.version || null,
    draftSourceName: draft?.sourceName || null,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("manage_settings");
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please select a favicon image file." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const bundle = await generateFaviconBundle(buffer);
    const draftVersion = String(Date.now());

    await connectDB();
    await FaviconBundle.findOneAndUpdate(
      { key: "draft" },
      {
        $set: {
          key: "draft",
          version: draftVersion,
          sourceName: file.name,
          mimeType: file.type || "image/png",
          assets: bundle,
        },
      },
      { upsert: true, new: true }
    );

    await logAdminActivity({
      admin: auth.admin,
      action: "STAGE_FAVICON",
      module: "settings",
      summary: `Uploaded and auto-resized favicon preview (${file.name})`,
      ipAddress: auth.ip,
    });

    return NextResponse.json(
      {
        ok: true,
        draftVersion,
        sourceName: file.name,
        generatedSizes: [
          "favicon.ico",
          "favicon-16x16.png",
          "favicon-32x32.png",
          "favicon-48x48.png",
          "apple-touch-icon.png (180x180)",
          "icon-192x192.png",
          "icon-512x512.png",
        ],
        previewUrls: {
          tab16: `/api/favicon/favicon-16x16.png?scope=draft&v=${draftVersion}`,
          tab32: `/api/favicon/favicon-32x32.png?scope=draft&v=${draftVersion}`,
          standard48: `/api/favicon/favicon-48x48.png?scope=draft&v=${draftVersion}`,
          apple180: `/api/favicon/apple-touch-icon.png?scope=draft&v=${draftVersion}`,
          badge192: `/api/favicon/icon-192x192.png?scope=draft&v=${draftVersion}`,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to process favicon image.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PUT() {
  const auth = await requireAdminApi("manage_settings");
  if (!auth.ok) return auth.response;

  await connectDB();
  const draft = await FaviconBundle.findOne({ key: "draft" }).lean();
  if (!draft?.assets) {
    return NextResponse.json(
      { error: "No new uploaded favicon waiting to save." },
      { status: 400 }
    );
  }

  const publishedVersion = String(Date.now());
  await FaviconBundle.findOneAndUpdate(
    { key: "published" },
    {
      $set: {
        key: "published",
        version: publishedVersion,
        sourceName: draft.sourceName || "custom-favicon",
        mimeType: draft.mimeType || "image/png",
        assets: draft.assets,
      },
    },
    { upsert: true, new: true }
  );

  await FaviconBundle.deleteOne({ key: "draft" });

  const updatedSettings = await WebsiteSettings.findOneAndUpdate(
    { key: "primary" },
    {
      $set: {
        customFaviconEnabled: true,
        faviconVersion: publishedVersion,
      },
    },
    { upsert: true, new: true }
  );

  await logAdminActivity({
    admin: auth.admin,
    action: "UPDATE_FAVICON",
    module: "settings",
    summary: `Published custom resized favicon (${draft.sourceName || "uploaded"}) v=${publishedVersion}`,
    ipAddress: auth.ip,
  });

  revalidateAllFaviconLayouts();

  return NextResponse.json({
    ok: true,
    customFaviconEnabled: true,
    faviconVersion: publishedVersion,
    settings: updatedSettings,
  });
}

export async function DELETE() {
  const auth = await requireAdminApi("manage_settings");
  if (!auth.ok) return auth.response;

  await connectDB();
  await FaviconBundle.deleteMany({ key: { $in: ["draft", "published"] } });

  const restoredVersion = String(Date.now());
  const updatedSettings = await WebsiteSettings.findOneAndUpdate(
    { key: "primary" },
    {
      $set: {
        customFaviconEnabled: false,
        faviconVersion: restoredVersion,
      },
    },
    { upsert: true, new: true }
  );

  await logAdminActivity({
    admin: auth.admin,
    action: "RESTORE_DEFAULT_FAVICON",
    module: "settings",
    summary: `Restored default brand symbol favicon v=${restoredVersion}`,
    ipAddress: auth.ip,
  });

  revalidateAllFaviconLayouts();

  return NextResponse.json({
    ok: true,
    customFaviconEnabled: false,
    faviconVersion: restoredVersion,
    settings: updatedSettings,
  });
}
