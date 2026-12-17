import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { UsersManager } from "@/components/admin/UsersManager";

export default async function AdminUsersPage() {
  const admin = await getAdminSession();
  if (!admin || !hasPermission(admin.permissions, "manage_users")) {
    redirect("/admin");
  }
  return <UsersManager />;
}
