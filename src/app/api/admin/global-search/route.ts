import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { hasPermission } from "@/lib/auth/permissions";
import { requireAdminApi } from "@/lib/auth/session";
import {
  Agent,
  FinancialInvoice,
  HajjRegistration,
  UmrahGroup,
  UmrahGroupMember,
} from "@/models";
import { formatBdtFromPaisa } from "@/lib/finance/money";
import { escapeRegex } from "@/lib/security/crypto";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  const q = (request.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  await connectDB();
  const rx = new RegExp(escapeRegex(q), "i");
  const canViewFinance = hasPermission(auth.admin.permissions, "view_master_due_list");
  const canViewHajj = hasPermission(auth.admin.permissions, "manage_hajj_registrations");
  const canViewUmrah = hasPermission(auth.admin.permissions, "manage_umrah_groups");
  const canViewPassport = hasPermission(auth.admin.permissions, "view_passenger_documents");
  const isSuperAdmin = auth.admin.roleSlug === "super-admin";

  const results: Array<{
    type: string;
    title: string;
    subtitle: string;
    badge?: string;
    href: string;
  }> = [];

  if (canViewFinance) {
    const invOr: Record<string, unknown>[] = [
      { invoiceNumber: rx },
      { responsiblePartyName: rx },
      { responsiblePartyPhone: rx },
      { linkedPassengerName: rx },
      { registrationReference: rx },
      { pnrReference: rx },
    ];
    if (canViewPassport) invOr.push({ linkedPassportNumber: rx });
    const invoices = await FinancialInvoice.find({ $or: invOr }).limit(6).lean();
    for (const inv of invoices) {
      results.push({
        type: "Invoice",
        title: `${inv.invoiceNumber} — ${inv.responsiblePartyName}`,
        subtitle: `${inv.serviceCategory} • Due: ${formatBdtFromPaisa(inv.outstandingPaisa)}`,
        badge: inv.paymentStatus,
        href: `/admin/finance/due-list?q=${encodeURIComponent(inv.invoiceNumber)}`,
      });
    }

    const agents = await Agent.find({ $or: [{ name: rx }, { agentCode: rx }, { phone: rx }] })
      .limit(4)
      .lean();
    for (const a of agents) {
      results.push({
        type: "Agent",
        title: `${a.name} (${a.agentCode})`,
        subtitle: a.phone,
        href: `/admin/finance/due-list?groupBy=agent&agentId=${String(a._id)}`,
      });
    }
  }

  if (canViewHajj) {
    const hajjOr: Record<string, unknown>[] = [
      { referenceNumber: rx },
      { fullName: rx },
      { phone: rx },
      { officialTrackingNumber: rx },
    ];
    if (canViewPassport) hajjOr.push({ passportNumber: rx });
    const regs = await HajjRegistration.find({ $or: hajjOr }).limit(5).lean();
    for (const r of regs) {
      results.push({
        type: "Hajj Dossier",
        title: `${r.fullName} (${r.referenceNumber})`,
        subtitle: `Hajj ${r.hajjYear || "2028"} • Due: ${formatBdtFromPaisa(r.outstandingPaisa || 0)}`,
        badge: r.lifecycleStatus,
        href: `/admin/hajj-registrations/${String(r._id)}`,
      });
    }
  }

  if (canViewUmrah) {
    const groupFilter: Record<string, unknown> = {
      $or: [{ groupCode: rx }, { groupName: rx }],
      ...(isSuperAdmin ? {} : { status: { $nin: ["Inactive", "Archived"] } }),
    };
    const [groups, members] = await Promise.all([
      UmrahGroup.find(groupFilter).limit(4).lean(),
      UmrahGroupMember.find({
        $or: [
          { fullName: rx },
          { phone: rx },
          ...(canViewPassport ? [{ passportNumber: rx }] : []),
        ],
      })
        .limit(4)
        .lean(),
    ]);
    for (const g of groups) {
      results.push({
        type: "Umrah Group",
        title: `${g.groupName} (${g.groupCode})`,
        subtitle: `${g.confirmedSeats}/${g.totalCapacity} seats booked`,
        badge: g.status,
        href: `/admin/umrah-groups/${String(g._id)}`,
      });
    }
    for (const m of members) {
      results.push({
        type: "Umrah Member",
        title: m.fullName,
        subtitle: `${m.phone} • ${m.seatStatus}`,
        badge: m.visaStatus,
        href: `/admin/umrah-groups/${String(m.groupId)}`,
      });
    }
  }

  return NextResponse.json({ results });
}
