import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { ADMIN_RESOURCES } from "@/lib/api/admin-resources";

const EXPORTABLE = new Set([
  "bookings",
  "inquiries",
  "custom-requests",
  "job-applications",
  "employer-demands",
  "hajj-registrations",
]);

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  if (!EXPORTABLE.has(resource) || !ADMIN_RESOURCES[resource]) {
    return NextResponse.json({ error: "Resource is not exportable" }, { status: 400 });
  }

  const auth = await requireAdminApi("export");
  if (!auth.ok) return auth.response;

  await connectDB();
  const cfg = ADMIN_RESOURCES[resource];
  const rows = (await cfg.model.find().sort({ createdAt: -1 }).limit(5000).lean()) as Record<string, unknown>[];

  const headersSet = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (key === "__v" || key === "privateDocumentIds" || key === "privateCvDocId") continue;
      headersSet.add(key);
    }
  }
  const columns = Array.from(headersSet);
  const lines = [columns.join(",")];
  for (const row of rows) {
    lines.push(columns.map((col) => escapeCsvCell(row[col])).join(","));
  }

  await logAdminActivity({
    admin: auth.admin,
    action: "EXPORT_CSV",
    module: resource,
    summary: `Exported ${rows.length} ${cfg.label} rows to CSV`,
    ipAddress: auth.ip,
  });

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${resource}-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
