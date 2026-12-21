"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandLogos } from "@/components/shared/BrandLogos";
import {
  Menu,
  X,
  LogOut,
  Search,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  Wallet,
  Banknote,
  Receipt,
  Users,
  Landmark,
  MoonStar,
  Globe,
  Briefcase,
  Plane,
  Palmtree,
  HeartPulse,
  CalendarCheck,
  MessageSquare,
  Images,
  Settings,
  ShieldCheck,
  Bell,
  FileText,
  UserCircle2,
  BookOpen,
} from "lucide-react";
import { ADMIN_MODULES, hasPermission } from "@/lib/auth/permissions";
import type { AuthenticatedAdmin } from "@/lib/auth/session";
import { Badge, Input } from "@/components/ui/primitives";

const GROUPS = [
  "Overview",
  "Financial Management",
  "Hajj & Umrah",
  "Homepage & Navigation",
  "Overseas & Verification",
  "Tickets, Tours & Medical",
  "Bookings & Inquiries",
  "Company, Media & Reviews",
  "System & Security",
] as const;

function getModuleIcon(id: string) {
  if (id === "dashboard") return LayoutDashboard;
  if (id === "due-list" || id === "service-due" || id === "agent-due" || id === "passenger-due") return Wallet;
  if (id === "receive-payment") return Banknote;
  if (id === "payment-history") return Receipt;
  if (id === "agents" || id === "users" || id === "management-board") return Users;
  if (id.startsWith("hajj")) return Landmark;
  if (id.startsWith("umrah")) return MoonStar;
  if (id === "countries" || id.includes("visa") || id.includes("verification")) return Globe;
  if (id.includes("job") || id.includes("employer") || id.includes("corporate")) return Briefcase;
  if (id.includes("air")) return Plane;
  if (id.includes("tour")) return Palmtree;
  if (id.includes("medical")) return HeartPulse;
  if (id === "bookings") return CalendarCheck;
  if (id === "blogs") return BookOpen;
  if (id === "inquiries" || id === "help-desk") return MessageSquare;
  if (id.includes("gallery") || id.includes("video") || id.includes("media")) return Images;
  if (id === "settings" || id === "contact-settings" || id === "seo") return Settings;
  if (id === "activity-logs" || id === "accreditations") return ShieldCheck;
  return FileText;
}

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

  // Global search & top dropdowns
  const [globalQ, setGlobalQ] = useState("");
  const [globalResults, setGlobalResults] = useState<
    Array<{ type: string; title: string; subtitle: string; badge?: string; href: string }>
  >([]);
  const [searchingGlobal, setSearchingGlobal] = useState(false);
  const [showGlobalDrop, setShowGlobalDrop] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  const permittedModulesCount = useMemo(
    () => ADMIN_MODULES.filter((m) => hasPermission(admin.permissions, m.requiredPermission)).length,
    [admin.permissions]
  );

  const visibleModules = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    return ADMIN_MODULES.filter((m) => {
      if (!hasPermission(admin.permissions, m.requiredPermission)) return false;
      if (!q) return true;
      return m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q);
    });
  }, [admin.permissions, navSearch]);

  const currentModule =
    ADMIN_MODULES.find((m) => m.href.split("?")[0] === pathname && !m.href.includes("?")) ||
    (pathname.startsWith("/admin/hajj-registrations/")
      ? ADMIN_MODULES.find((m) => m.id === "hajj-dossier")
      : pathname.startsWith("/admin/umrah-groups/")
        ? ADMIN_MODULES.find((m) => m.id === "umrah-groups")
        : ADMIN_MODULES[0]);

  useEffect(() => {
    const qTrim = globalQ.trim();
    if (qTrim.length < 2) {
      setGlobalResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchingGlobal(true);
      try {
        const res = await fetch(`/api/admin/global-search?q=${encodeURIComponent(qTrim)}`);
        if (res.ok) {
          const d = await res.json();
          setGlobalResults(d.results || []);
          setShowGlobalDrop(true);
        }
      } finally {
        setSearchingGlobal(false);
      }
    }, 240);
    return () => clearTimeout(timer);
  }, [globalQ]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setShowGlobalDrop(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#F4F7FC]">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#08254A]/50 lg:hidden"
        />
      )}

      {/* Sidebar (#08254A Design System) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/10 bg-[#08254A] text-white transition-all duration-200 lg:static ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "w-20" : "w-72"}`}
      >
        <div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3.5">
          {!collapsed && (
            <Link href="/admin" className="flex min-w-0 items-center gap-2">
              <div className="shrink-0 rounded-lg bg-white px-2 py-1">
                <BrandLogos variant="sidebar" />
              </div>
              <span className="truncate text-[10px] font-extrabold tracking-wide text-blue-100">
                ERP &amp; CMS
              </span>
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
                placeholder={`Search ${permittedModulesCount} modules...`}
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
                  <div className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-blue-300/90">
                    {group}
                  </div>
                )}
                <div className="space-y-0.5">
                  {mods.map((m) => {
                    const baseHref = m.href.split("?")[0];
                    const active =
                      !m.href.includes("?") &&
                      (pathname === baseHref ||
                        (baseHref === "/admin/umrah-groups" &&
                          pathname.startsWith("/admin/umrah-groups/")) ||
                        (baseHref === "/admin/hajj-registrations" &&
                          pathname.startsWith("/admin/hajj-registrations/") &&
                          m.id === "hajj-registrations"));
                    const ModIcon = getModuleIcon(m.id);
                    return (
                      <div key={m.id}>
                        <Link
                          href={m.href}
                          onClick={() => setSidebarOpen(false)}
                          title={m.label}
                          className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-[#2563EB] text-white shadow-xs"
                              : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10">
                            <ModIcon className="h-3.5 w-3.5" />
                          </span>
                          {!collapsed && <span className="truncate">{m.label}</span>}
                        </Link>
                        {m.id === "blogs" && !collapsed && (
                          <div className="mt-1 ml-7 space-y-0.5 border-l border-blue-400/25 pl-2.5">
                            <Link
                              href="/admin/blogs"
                              onClick={() => setSidebarOpen(false)}
                              className="block rounded-lg px-2 py-1 text-[11px] font-medium text-blue-100/85 hover:bg-white/10 hover:text-white"
                            >
                              All Blogs
                            </Link>
                            <Link
                              href="/admin/blogs?action=new"
                              onClick={() => setSidebarOpen(false)}
                              className="block rounded-lg px-2 py-1 text-[11px] font-medium text-blue-100/85 hover:bg-white/10 hover:text-white"
                            >
                              Add New Blog
                            </Link>
                            <Link
                              href="/admin/blogs?tab=categories"
                              onClick={() => setSidebarOpen(false)}
                              className="block rounded-lg px-2 py-1 text-[11px] font-medium text-blue-100/85 hover:bg-white/10 hover:text-white"
                            >
                              Blog Categories
                            </Link>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-blue-400/15 p-3">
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
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="rounded-xl border border-[#E2E8F0] p-2 text-[#0F172A] hover:bg-[#EFF6FF] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-xs sm:flex sm:text-sm">
              <Link href="/admin" className="font-semibold text-[#64748B] hover:text-[#2563EB]">
                Admin
              </Link>
              <ChevronRight className="h-4 w-4 text-[#64748B]" />
              <span className="truncate font-bold text-[#08254A]">{currentModule?.label}</span>
            </nav>
          </div>

          {/* Global Admin Search */}
          <div ref={searchWrapRef} className="relative hidden max-w-md flex-1 md:block">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <Input
              value={globalQ}
              onFocus={() => globalResults.length > 0 && setShowGlobalDrop(true)}
              onChange={(e) => setGlobalQ(e.target.value)}
              placeholder="Search name, passport no, phone, invoice no or PNR..."
              className="h-9 bg-[#F4F7FC] pl-9 text-xs"
            />
            {showGlobalDrop && (
              <div className="absolute left-0 right-0 top-10 z-50 max-h-80 overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl">
                {searchingGlobal ? (
                  <div className="p-3 text-center text-xs text-[#64748B]">Searching...</div>
                ) : globalResults.length === 0 ? (
                  <div className="p-3 text-center text-xs text-[#64748B]">No matching records found.</div>
                ) : (
                  globalResults.map((r, i) => (
                    <Link
                      key={i}
                      href={r.href}
                      onClick={() => {
                        setShowGlobalDrop(false);
                        setGlobalQ("");
                      }}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs hover:bg-[#EFF6FF]"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-bold text-[#08254A]">{r.title}</div>
                        <div className="truncate text-[11px] text-[#64748B]">
                          {r.type} • {r.subtitle}
                        </div>
                      </div>
                      {r.badge && <Badge variant="blue">{r.badge}</Badge>}
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="relative flex shrink-0 items-center gap-2">
            <Link
              href="/en"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#EFF6FF]/60 px-3 py-1.5 text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF] sm:inline-flex"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => {
                setShowAlertsMenu((v) => !v);
                setShowProfileMenu(false);
              }}
              aria-label="Notifications"
              className="relative rounded-xl border border-[#E2E8F0] p-2 text-[#64748B] hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowProfileMenu((v) => !v);
                setShowAlertsMenu(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-bold text-[#08254A] hover:bg-slate-50"
            >
              <UserCircle2 className="h-4 w-4 text-[#2563EB]" />
              <span className="hidden sm:inline">{admin.name}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
            </button>

            {showAlertsMenu && (
              <div className="absolute right-12 top-11 z-50 w-72 rounded-2xl border border-[#E2E8F0] bg-white p-3 text-xs shadow-xl">
                <div className="mb-2 font-extrabold text-[#08254A]">Quick Operational Alerts</div>
                <div className="space-y-1.5">
                  <Link
                    href="/admin/finance/due-list?dueState=critical72h"
                    onClick={() => setShowAlertsMenu(false)}
                    className="block rounded-xl bg-red-50 p-2.5 font-semibold text-red-700 hover:bg-red-100"
                  >
                    View Critical &lt;72h Departure Dues
                  </Link>
                  <Link
                    href="/admin/bookings"
                    onClick={() => setShowAlertsMenu(false)}
                    className="block rounded-xl bg-[#F4F7FC] p-2.5 font-semibold text-[#08254A] hover:bg-[#EFF6FF]"
                  >
                    Review Public Booking Requests
                  </Link>
                </div>
              </div>
            )}

            {showProfileMenu && (
              <div className="absolute right-0 top-11 z-50 w-56 rounded-2xl border border-[#E2E8F0] bg-white p-3 text-xs shadow-xl">
                <div className="border-b border-[#E2E8F0] pb-2">
                  <div className="font-extrabold text-[#08254A]">{admin.name}</div>
                  <div className="text-[11px] text-[#64748B]">{admin.email}</div>
                  <Badge variant="blue" className="mt-1">
                    {admin.roleName}
                  </Badge>
                </div>
                <div className="mt-2 space-y-1">
                  <Link
                    href="/admin/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="block rounded-lg px-2.5 py-1.5 font-semibold hover:bg-slate-50"
                  >
                    Website Settings
                  </Link>
                  <Link
                    href="/admin/activity-logs"
                    onClick={() => setShowProfileMenu(false)}
                    className="block rounded-lg px-2.5 py-1.5 font-semibold hover:bg-slate-50"
                  >
                    Activity Logs
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-left font-bold text-[#EF4444] hover:bg-red-50"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
