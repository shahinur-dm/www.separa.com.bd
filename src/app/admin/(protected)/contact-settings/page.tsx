import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { SettingsManager } from "@/components/admin/SettingsManager";

export default async function AdminContactSettingsPage() {
  const admin = await getAdminSession();
  if (!admin || !hasPermission(admin.permissions, "manage_settings")) {
    redirect("/admin");
  }
  return <SettingsManager mode="contact" />;
}
