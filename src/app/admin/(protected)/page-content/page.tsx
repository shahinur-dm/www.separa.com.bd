import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { PageManagerEditor } from "@/components/admin/PageManagerEditor";

export default async function AdminPageContentRoute() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "edit")) {
    redirect("/admin");
  }
  return <PageManagerEditor />;
}
