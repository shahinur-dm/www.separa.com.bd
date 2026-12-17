import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { ADMIN_MODULES, hasPermission } from "@/lib/auth/permissions";
import { MODULE_SCHEMAS } from "@/lib/admin-module-schemas";
import { ResourceCrudManager } from "@/components/admin/ResourceCrudManager";

export default async function DynamicAdminModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const schema = MODULE_SCHEMAS[module];
  if (!schema) notFound();

  const modDef = ADMIN_MODULES.find((m) => m.id === module);
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (modDef && !hasPermission(admin.permissions, modDef.requiredPermission)) {
    redirect("/admin");
  }

  return <ResourceCrudManager schema={schema} />;
}
