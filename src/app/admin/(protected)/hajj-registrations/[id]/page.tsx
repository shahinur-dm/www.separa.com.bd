import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { HajjDossierClient } from "@/components/admin/hajj/HajjDossierClient";

export default async function HajjDossierDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "manage_hajj_registrations")) {
    redirect("/admin");
  }

  return (
    <HajjDossierClient
      registrationId={id}
      canReceivePayment={hasPermission(admin.permissions, "receive_payments")}
      canReversePayment={hasPermission(admin.permissions, "reverse_payments")}
      canExport={hasPermission(admin.permissions, "export_financial_reports")}
    />
  );
}
