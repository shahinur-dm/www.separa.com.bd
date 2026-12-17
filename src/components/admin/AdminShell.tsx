"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LogOut,
  Search,
  ChevronRight,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { ADMIN_MODULES, hasPermission } from "@/lib/auth/permissions";
import type { AuthenticatedAdmin } from "@/lib/auth/session";
import { Badge, Input } from "@/components/ui/primitives";

const GROUPS = [
  "Overview",
  "Homepage & Navigation",
  "Hajj & Umrah",
  "Overseas & Verification",
  "Tickets, Tours & Medical",
  "Bookings & Inquiries",
  "Company, Media & Reviews",
  "System & Security",
] as const;

export function AdminShell({
  admin,
  children,
}: {
  admin: AuthenticatedAdmin;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [navSearch, setNavSearch] = useState("");

  const visibleModules = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    return ADMIN_MODULES.filter((m) => {
      if (!hasPermission(admin.permissions, m.requiredPermission)) return false;
      if (!q) return true;
      return m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q);
    });
  }, [admin.permissions, navSearch]);

  const currentModule = ADMIN_MODULES.find((m) => m.href === pathname) || ADMIN_MODULES[0];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#062B5B]/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E2E8F0] bg-[#062B5B] text-white transition-all duration-200 lg:static ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "w-20" : "w-72"}`}
      >
        <div className="flex items-center justify-between border-b border-blue-400/20 px-4 py-3.5">
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="rounded-lg bg-white px-2 py-1">
                <Image
                  src="/images/brand/shukran-separa-logo.png"
                  alt="Logo"
                  width={239}
                  height={111}
                  className="h-7 w-auto object-contain"
                />
              </div>
              <span className="text-xs font-extrabold tracking-wide text-blue-100">ADMIN CMS</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar width"
            className="hidden rounded-lg p-1.5 text-blue-200 hover:bg-white/10 lg:inline-flex"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!collapsed && (
          <div className="p-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-blue-200" />
              <Input
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                placeholder="Search 38 modules..."
                className="h-9 border-blue-400/25 bg-white/10 pl-8 text-xs text-white placeholder:text-blue-200/70"
              />
            </div>
          </div>
        )}

        <nav aria-label="Admin Modules" className="flex-1 space-y-4 overflow-y-auto px-3 pb-6">
          {GROUPS.map((group) => {
            const mods = visibleModules.filter((m) => m.group === group);
            if (mods.length === 0) return null;
            return (
              <div key={group}>
                {!collapsed && (
                  <div className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-blue-300">
                    {group}
                  </div>
                )}
                <div className="space-y-0.5">
                  {mods.map((m) => {
                    const active = pathname === m.href;
                    return (
                      <Link
                        key={m.id}
                        href={m.href}
                        onClick={() => setSidebarOpen(false)}
                        title={m.label}
                        className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#0057D9] text-white shadow-xs"
                            : "text-blue-100 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/10 text-[10px] font-bold">
                          {String(m.number).padStart(2, "0")}
                        </span>
                        {!collapsed && <span className="truncate">{m.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-blue-400/20 p-3">
          {!collapsed && (
            <div className="mb-2 rounded-xl bg-white/10 p-2.5 text-xs">
              <div className="font-bold text-white">{admin.name}</div>
              <div className="text-[11px] text-blue-200">{admin.roleName}</div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600/90 px-3 py-2 text-xs font-bold text-white hover:bg-red-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            {!collapsed && <span>Secure Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="rounded-xl border border-[#E2E8F0] p-2 text-[#0F172A] hover:bg-[#EFF6FF] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm">
              <Link href="/admin" className="font-semibold text-[#64748B] hover:text-[#0057D9]">
                Admin
              </Link>
              <ChevronRight className="h-4 w-4 text-[#64748B]" />
              <span className="font-bold text-[#062B5B]">{currentModule?.label}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant="blue" className="hidden sm:inline-flex">
              {admin.roleName}
            </Badge>
            <Link
              href="/en"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#EFF6FF]/60 px-3 py-1.5 text-xs font-bold text-[#0057D9] hover:bg-[#EFF6FF]"
            >
              <span>View Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
