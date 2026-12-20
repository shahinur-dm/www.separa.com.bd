import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { MasterDueListClient } from "@/components/admin/finance/MasterDueListClient";

export default async function MasterDueListPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "view_master_due_list")) {
    redirect("/admin");
  }

  return (
    <MasterDueListClient
      canReceivePayment={hasPermission(admin.permissions, "receive_payments")}
      canExport={hasPermission(admin.permissions, "export_financial_reports")}
    />
  );
}
