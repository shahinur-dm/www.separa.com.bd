import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { HajjRegistrationsClient } from "@/components/admin/hajj/HajjRegistrationsClient";

export default async function HajjRegistrationsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "manage_hajj_registrations")) {
    redirect("/admin");
  }

  return (
    <HajjRegistrationsClient
      canReceivePayment={hasPermission(admin.permissions, "receive_payments")}
      canManageQuota={hasPermission(admin.permissions, "manage_quota")}
      canExport={hasPermission(admin.permissions, "export_financial_reports")}
    />
  );
}
