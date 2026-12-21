import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { BlogManagerClient } from "@/components/admin/blog/BlogManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.permissions, "view")) {
    redirect("/admin");
  }

  return (
    <BlogManagerClient
      canCreate={hasPermission(admin.permissions, "create")}
      canEdit={hasPermission(admin.permissions, "edit")}
      canPublish={hasPermission(admin.permissions, "publish")}
      canDelete={hasPermission(admin.permissions, "delete")}
    />
  );
}
