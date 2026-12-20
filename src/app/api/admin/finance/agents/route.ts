import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { Agent, FinancialInvoice, UmrahGroupMember, HajjRegistration } from "@/models";
import { escapeRegex, sanitizeObject } from "@/lib/security/crypto";
import { generateReferenceNumber } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("view_master_due_list");
  if (!auth.ok) return auth.response;

  await connectDB();
  const q = (request.nextUrl.searchParams.get("q") || "").trim();
  const filter: Record<string, unknown> = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { companyName: rx }, { phone: rx }, { agentCode: rx }];
  }

  const agents = await Agent.find(filter).sort({ name: 1 }).lean();

  // Aggregate financial totals ONLY where responsiblePartyType === "Agent" (prevents double counting!)
  const invoiceAgg = await FinancialInvoice.aggregate([
    {
      $match: {
        responsiblePartyType: "Agent",
        agentId: { $ne: null },
        paymentStatus: { $ne: "Cancelled" },
      },
    },
    {
      $group: {
        _id: "$agentId",
        invoiceCount: { $sum: 1 },
        totalBilledPaisa: { $sum: "$netBilledPaisa" },
        totalPaidPaisa: { $sum: "$netPaidPaisa" },
        totalOutstandingPaisa: { $sum: "$outstandingPaisa" },
      },
    },
  ]);

  const [umrahLinks, hajjLinks] = await Promise.all([
    UmrahGroupMember.aggregate([
      { $match: { agentId: { $ne: null }, seatStatus: { $ne: "Cancelled" } } },
      { $group: { _id: "$agentId", count: { $sum: 1 } } },
    ]),
    HajjRegistration.aggregate([
      { $match: { agentId: { $ne: null } } },
      { $group: { _id: "$agentId", count: { $sum: 1 } } },
    ]),
  ]);

  const aggMap = new Map(invoiceAgg.map((r) => [String(r._id), r]));
  const paxMap = new Map<string, number>();
  for (const r of [...umrahLinks, ...hajjLinks]) {
    paxMap.set(String(r._id), (paxMap.get(String(r._id)) || 0) + Number(r.count || 0));
  }

  const items = agents.map((a) => {
    const stats = aggMap.get(String(a._id));
    return {
      ...a,
      invoiceCount: stats?.invoiceCount || 0,
      linkedPassengersCount: paxMap.get(String(a._id)) || 0,
      totalBilledPaisa: stats?.totalBilledPaisa || 0,
      totalPaidPaisa: stats?.totalPaidPaisa || 0,
      totalOutstandingPaisa: stats?.totalOutstandingPaisa || 0,
    };
  });

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi("create");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const clean = sanitizeObject(raw as Record<string, unknown>);
  const name = String(clean.name || "").trim();
  const phone = String(clean.phone || "").trim();
  if (!name || !phone) {
    return NextResponse.json({ error: "Agent name and phone number are required." }, { status: 400 });
  }

  await connectDB();
  const agentCode = String(clean.agentCode || generateReferenceNumber("AGT"))
    .trim()
    .toUpperCase();

  const created = await Agent.create({
    agentCode,
    name,
    companyName: String(clean.companyName || "").trim(),
    phone,
    email: String(clean.email || "").trim(),
    address: String(clean.address || "").trim(),
    district: String(clean.district || "").trim(),
    commissionNotes: String(clean.commissionNotes || "").trim(),
    notes: String(clean.notes || "").trim(),
    isActive: clean.isActive !== false,
    createdByEmail: auth.admin.email,
  });

  await logAdminActivity({
    admin: auth.admin,
    action: "CREATE_AGENT",
    module: "agents",
    targetId: String(created._id),
    summary: `Created Agent ${created.name} (${created.agentCode})`,
    ipAddress: auth.ip,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
