import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { AgentsManagerClient } from "@/components/admin/finance/AgentsManagerClient";

export default async function AgentsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "view_master_due_list")) {
    redirect("/admin");
  }
  return <AgentsManagerClient />;
}
