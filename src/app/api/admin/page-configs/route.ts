import { NextResponse, type NextRequest } from "next/server";
import { PageConfig } from "@/models/site";
import { requireAdminApi } from "@/lib/auth/session";
import { ensurePageConfigsSeeded } from "@/lib/page-config-seed";

export async function GET(_request: NextRequest) {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await ensurePageConfigsSeeded();
  const items = await PageConfig.find().sort({ routePath: 1 }).lean();
  return NextResponse.json({ items });
}
