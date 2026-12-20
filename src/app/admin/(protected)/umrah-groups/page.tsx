import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { UmrahGroupsClient } from "@/components/admin/umrah/UmrahGroupsClient";

export default async function UmrahGroupsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "manage_umrah_groups")) {
    redirect("/admin");
  }

  return (
    <UmrahGroupsClient
      canExport={hasPermission(admin.permissions, "export_financial_reports")}
    />
  );
}
