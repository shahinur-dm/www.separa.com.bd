import { NextResponse, type NextRequest } from "next/server";
import { getBlogListingData } from "@/lib/public-data";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const q = (sp.get("q") || "").trim();
    const category = (sp.get("category") || "").trim();
    const page = Math.max(1, Number(sp.get("page") || 1));
    const limit = Math.min(24, Math.max(1, Number(sp.get("limit") || 9)));

    const data = await getBlogListingData({ q, category, page, limit });
    return NextResponse.json(data);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load published blogs";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
