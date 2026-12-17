import { connectDB } from "@/lib/db";
import { PageConfig } from "@/models/site";
import { DEFAULT_PAGE_CONFIGS } from "@/lib/page-config-defaults";

export async function ensurePageConfigsSeeded() {
  await connectDB();
  for (const cfg of DEFAULT_PAGE_CONFIGS) {
    await PageConfig.updateOne(
      { pageKey: cfg.pageKey },
      { $setOnInsert: { ...cfg, status: "published", isPublished: true, hasUnpublishedChanges: false } },
      { upsert: true }
    );
  }
}
