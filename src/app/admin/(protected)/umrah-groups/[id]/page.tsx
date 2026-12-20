import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { UmrahGroupDetailsClient } from "@/components/admin/umrah/UmrahGroupDetailsClient";

export default async function UmrahGroupDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "manage_umrah_groups")) {
    redirect("/admin");
  }

  return (
    <UmrahGroupDetailsClient
      groupId={id}
      canReceivePayment={hasPermission(admin.permissions, "receive_payments")}
      canExport={hasPermission(admin.permissions, "export_financial_reports")}
    />
  );
}
