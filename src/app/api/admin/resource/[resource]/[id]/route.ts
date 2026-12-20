import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminApi, logAdminActivity } from "@/lib/auth/session";
import { ADMIN_RESOURCES, triggerRevalidate } from "@/lib/api/admin-resources";
import { sanitizeObject } from "@/lib/security/crypto";
import { hasPermission } from "@/lib/auth/permissions";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  const cfg = ADMIN_RESOURCES[resource];
  if (!cfg) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await connectDB();
  const item = await cfg.model.findById(id).lean();
  if (!item) return NextResponse.json({ error: "Record not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  const cfg = ADMIN_RESOURCES[resource];
  if (!cfg) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  if (cfg.readOnly) return NextResponse.json({ error: "Resource is read-only" }, { status: 405 });

  const auth = await requireAdminApi("edit");
  if (!auth.ok) return auth.response;

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const clean = sanitizeObject(raw as Record<string, unknown>);
  delete clean._id;

  if (
    ("isPublished" in clean || "isActive" in clean) &&
    !hasPermission(auth.admin.permissions, "publish")
  ) {
    // Allow bookings/inquiries status updates without publish permission, but gate content publishing
    if (["hajj-packages", "umrah-packages", "tour-packages", "jobs", "banners", "services"].includes(resource)) {
      return NextResponse.json({ error: "Missing publish permission" }, { status: 403 });
    }
  }

  try {
    await connectDB();
    if (resource === "services") {
      const existing = (await cfg.model.findById(id).lean()) as {
        isMandatory?: boolean;
        placement?: string;
      } | null;
      if (existing?.isMandatory) {
        if ("isPublished" in clean && clean.isPublished === false) {
          return NextResponse.json(
            { error: "The 6 primary hero services cannot be unpublished." },
            { status: 400 }
          );
        }
        if ("href" in clean && (!clean.href || typeof clean.href !== "string" || !clean.href.trim().startsWith("/"))) {
          return NextResponse.json(
            { error: "Mandatory primary services must point to a valid internal route starting with '/'." },
            { status: 400 }
          );
        }
      }
    }
    const updated = await cfg.model.findByIdAndUpdate(id, { $set: clean }, { new: true, runValidators: true });
    if (!updated) return NextResponse.json({ error: "Record not found" }, { status: 404 });

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module: resource,
      targetId: id,
      summary: `Updated ${cfg.label} (${id})`,
      ipAddress: auth.ip,
    });
    triggerRevalidate(cfg.revalidatePaths);
    return NextResponse.json({ item: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update record";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  const cfg = ADMIN_RESOURCES[resource];
  if (!cfg) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  if (cfg.readOnly) return NextResponse.json({ error: "Resource is read-only" }, { status: 405 });

  const auth = await requireAdminApi("delete");
  if (!auth.ok) return auth.response;

  await connectDB();
  if (resource === "services") {
    const existing = (await cfg.model.findById(id).lean()) as { isMandatory?: boolean } | null;
    if (existing?.isMandatory) {
      return NextResponse.json(
        { error: "Mandatory primary services cannot be deleted. You may edit their titles, icons, or order." },
        { status: 400 }
      );
    }
  }
  const deleted = await cfg.model.findByIdAndDelete(id);
  if (!deleted) return NextResponse.json({ error: "Record not found" }, { status: 404 });

  await logAdminActivity({
    admin: auth.admin,
    action: "DELETE",
    module: resource,
    targetId: id,
    summary: `Deleted ${cfg.label} (${id})`,
    ipAddress: auth.ip,
  });
  triggerRevalidate(cfg.revalidatePaths);
  return NextResponse.json({ ok: true });
}
