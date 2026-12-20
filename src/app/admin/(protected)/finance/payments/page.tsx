import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { PaymentsHistoryClient } from "@/components/admin/finance/PaymentsHistoryClient";

export default async function PaymentsHistoryPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "view_financial_dashboard")) {
    redirect("/admin");
  }

  return (
    <PaymentsHistoryClient
      canReverse={hasPermission(admin.permissions, "reverse_payments")}
      canExport={hasPermission(admin.permissions, "export_financial_reports")}
    />
  );
}
