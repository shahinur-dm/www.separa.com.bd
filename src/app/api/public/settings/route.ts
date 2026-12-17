import { NextResponse } from "next/server";
import { getSiteShellData } from "@/lib/public-data";

export async function GET() {
  try {
    const data = await getSiteShellData();
    return NextResponse.json(data);
  } catch (err) {
    console.error("Settings GET error:", err);
    return NextResponse.json({ error: "Failed to load site settings" }, { status: 500 });
  }
}
