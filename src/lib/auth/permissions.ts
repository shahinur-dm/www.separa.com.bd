export const PERMISSION_KEYS = [
  "view",
  "create",
  "edit",
  "delete",
  "publish",
  "export",
  "access_private_docs",
  "manage_users",
  "manage_settings",
  "view_financial_dashboard",
  "view_master_due_list",
  "receive_payments",
  "reverse_payments",
  "export_financial_reports",
  "view_passenger_documents",
  "manage_umrah_groups",
  "manage_hajj_registrations",
  "manage_quota",
  "view_activity_logs",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export interface RoleDefinition {
  slug: string;
  name: string;
  description: string;
  permissions: PermissionKey[];
}

export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    slug: "super-admin",
    name: "Super Admin",
    description: "Full unrestricted administrative control across all CMS, pilgrimage, group, and financial modules.",
    permissions: [...PERMISSION_KEYS],
  },
  {
    slug: "admin",
    name: "Admin",
    description: "Operational administrator with full content, booking, recruitment, pilgrimage, and financial access.",
    permissions: [
      "view",
      "create",
      "edit",
      "delete",
      "publish",
      "export",
      "access_private_docs",
      "manage_settings",
      "view_financial_dashboard",
      "view_master_due_list",
      "receive_payments",
      "reverse_payments",
      "export_financial_reports",
      "view_passenger_documents",
      "manage_umrah_groups",
      "manage_hajj_registrations",
      "manage_quota",
      "view_activity_logs",
    ],
  },
  {
    slug: "content-manager",
    name: "Content Manager",
    description: "Manages packages, banners, services, galleries, videos, pages, translations, and SEO.",
    permissions: ["view", "create", "edit", "delete", "publish"],
  },
  {
    slug: "booking-manager",
    name: "Booking Manager",
    description: "Manages Hajj/Umrah/Tour bookings, Umrah groups, Hajj registrations, dues, and receipts.",
    permissions: [
      "view",
      "create",
      "edit",
      "export",
      "access_private_docs",
      "view_financial_dashboard",
      "view_master_due_list",
      "receive_payments",
      "export_financial_reports",
      "view_passenger_documents",
      "manage_umrah_groups",
      "manage_hajj_registrations",
    ],
  },
  {
    slug: "recruitment-manager",
    name: "Recruitment Manager",
    description: "Manages overseas jobs, countries, visa info, job applications, corporate clients, and employer demands.",
    permissions: [
      "view",
      "create",
      "edit",
      "publish",
      "export",
      "access_private_docs",
      "view_passenger_documents",
    ],
  },
  {
    slug: "support-staff",
    name: "Support Staff",
    description: "Handles general inquiries, help desk items, and status updates without destructive actions.",
    permissions: ["view", "edit"],
  },
];

export interface AdminModuleDef {
  id: string;
  number: number;
  label: string;
  href: string;
  group:
    | "Overview"
    | "Financial Management"
    | "Homepage & Navigation"
    | "Hajj & Umrah"
    | "Overseas & Verification"
    | "Tickets, Tours & Medical"
    | "Bookings & Inquiries"
    | "Company, Media & Reviews"
    | "System & Security";
  requiredPermission: PermissionKey;
}

export const ADMIN_MODULES: AdminModuleDef[] = [
  { id: "dashboard", number: 1, label: "Dashboard", href: "/admin", group: "Overview", requiredPermission: "view" },
  { id: "users", number: 2, label: "Admin Users & Permissions", href: "/admin/users", group: "System & Security", requiredPermission: "manage_users" },
  { id: "homepage", number: 3, label: "Homepage Management", href: "/admin/homepage", group: "Homepage & Navigation", requiredPermission: "edit" },
  { id: "banners", number: 4, label: "Banner & Slider Management", href: "/admin/banners", group: "Homepage & Navigation", requiredPermission: "edit" },
  { id: "services", number: 5, label: "Service Management", href: "/admin/services", group: "Homepage & Navigation", requiredPermission: "edit" },
  { id: "hajj-packages", number: 6, label: "Hajj Package Management", href: "/admin/hajj-packages", group: "Hajj & Umrah", requiredPermission: "view" },
  { id: "hajj-registrations", number: 7, label: "Hajj Registration Management", href: "/admin/hajj-registrations", group: "Hajj & Umrah", requiredPermission: "manage_hajj_registrations" },
  { id: "umrah-packages", number: 8, label: "Umrah Package Management", href: "/admin/umrah-packages", group: "Hajj & Umrah", requiredPermission: "view" },
  { id: "custom-requests", number: 9, label: "Custom Package Requests", href: "/admin/custom-requests", group: "Hajj & Umrah", requiredPermission: "view" },
  { id: "countries", number: 10, label: "Country Management", href: "/admin/countries", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "visa-info", number: 11, label: "Visa Information Management", href: "/admin/visa-info", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "jobs", number: 12, label: "Overseas Job Management", href: "/admin/jobs", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "job-applications", number: 13, label: "Job Application Management", href: "/admin/job-applications", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "visa-verification", number: 14, label: "Visa Verification Links", href: "/admin/visa-verification", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "doc-verification", number: 15, label: "Document Verification Links", href: "/admin/doc-verification", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "help-desk", number: 16, label: "Passenger Help Desk", href: "/admin/help-desk", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "corporate-clients", number: 17, label: "Corporate Client Management", href: "/admin/corporate-clients", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "employer-demands", number: 18, label: "Employer Demand Management", href: "/admin/employer-demands", group: "Overseas & Verification", requiredPermission: "view" },
  { id: "airlines", number: 19, label: "Airline Management", href: "/admin/airlines", group: "Tickets, Tours & Medical", requiredPermission: "view" },
  { id: "air-tickets", number: 20, label: "Air Ticket & Fare Management", href: "/admin/air-tickets", group: "Tickets, Tours & Medical", requiredPermission: "view" },
  { id: "tour-packages", number: 21, label: "Tour Package Management", href: "/admin/tour-packages", group: "Tickets, Tours & Medical", requiredPermission: "view" },
  { id: "medical-support", number: 22, label: "Medical Support Management", href: "/admin/medical-support", group: "Tickets, Tours & Medical", requiredPermission: "view" },
  { id: "bookings", number: 23, label: "Booking Requests", href: "/admin/bookings", group: "Bookings & Inquiries", requiredPermission: "view" },
  { id: "inquiries", number: 24, label: "General Inquiries", href: "/admin/inquiries", group: "Bookings & Inquiries", requiredPermission: "view" },
  { id: "management-board", number: 25, label: "Management Board", href: "/admin/management-board", group: "Company, Media & Reviews", requiredPermission: "view" },
  { id: "photo-gallery", number: 26, label: "Photo Gallery & Albums", href: "/admin/photo-gallery", group: "Company, Media & Reviews", requiredPermission: "view" },
  { id: "videos", number: 27, label: "Video Gallery", href: "/admin/videos", group: "Company, Media & Reviews", requiredPermission: "view" },
  { id: "reviews", number: 28, label: "Reviews & Testimonials", href: "/admin/reviews", group: "Company, Media & Reviews", requiredPermission: "view" },
  { id: "success-stories", number: 29, label: "Success Stories", href: "/admin/success-stories", group: "Company, Media & Reviews", requiredPermission: "view" },
  { id: "accreditations", number: 30, label: "License & Accreditation", href: "/admin/accreditations", group: "Company, Media & Reviews", requiredPermission: "view" },
  { id: "media-library", number: 31, label: "Media Library", href: "/admin/media-library", group: "Company, Media & Reviews", requiredPermission: "view" },
  { id: "page-content", number: 32, label: "Page Content Management", href: "/admin/page-content", group: "Homepage & Navigation", requiredPermission: "edit" },
  { id: "translations", number: 33, label: "English & Bengali Content", href: "/admin/translations", group: "Homepage & Navigation", requiredPermission: "edit" },
  { id: "navigation", number: 34, label: "Menu & Footer Management", href: "/admin/navigation", group: "Homepage & Navigation", requiredPermission: "edit" },
  { id: "seo", number: 35, label: "SEO Management", href: "/admin/seo", group: "System & Security", requiredPermission: "edit" },
  { id: "contact-settings", number: 36, label: "Contact & Social Settings", href: "/admin/contact-settings", group: "System & Security", requiredPermission: "manage_settings" },
  { id: "settings", number: 37, label: "Website Settings", href: "/admin/settings", group: "System & Security", requiredPermission: "manage_settings" },
  { id: "activity-logs", number: 38, label: "Activity Logs", href: "/admin/activity-logs", group: "System & Security", requiredPermission: "view_activity_logs" },
  // New Hajj, Umrah & Financial ERP Modules (preserving all 38 above)
  { id: "hajj-dossier", number: 39, label: "Hajj Dossier & Installments", href: "/admin/hajj-registrations?view=dossier", group: "Hajj & Umrah", requiredPermission: "manage_hajj_registrations" },
  { id: "umrah-groups", number: 40, label: "Umrah Groups & Seat Tracker", href: "/admin/umrah-groups", group: "Hajj & Umrah", requiredPermission: "manage_umrah_groups" },
  { id: "due-list", number: 41, label: "Master Due List", href: "/admin/finance/due-list", group: "Financial Management", requiredPermission: "view_master_due_list" },
  { id: "service-due", number: 42, label: "Service-wise Due", href: "/admin/finance/due-list?tab=service", group: "Financial Management", requiredPermission: "view_master_due_list" },
  { id: "agent-due", number: 43, label: "Agent-wise Due", href: "/admin/finance/due-list?groupBy=agent", group: "Financial Management", requiredPermission: "view_master_due_list" },
  { id: "passenger-due", number: 44, label: "Passenger-wise Due", href: "/admin/finance/due-list?partyType=Direct%20Passenger", group: "Financial Management", requiredPermission: "view_master_due_list" },
  { id: "receive-payment", number: 45, label: "Receive Payment", href: "/admin/finance/due-list?action=receive-payment", group: "Financial Management", requiredPermission: "receive_payments" },
  { id: "payment-history", number: 46, label: "Payment History & Receipts", href: "/admin/finance/payments", group: "Financial Management", requiredPermission: "view_financial_dashboard" },
  { id: "agents", number: 47, label: "Agent Registry", href: "/admin/finance/agents", group: "Financial Management", requiredPermission: "view_master_due_list" },
  { id: "blogs", number: 48, label: "Blog Management", href: "/admin/blogs", group: "Company, Media & Reviews", requiredPermission: "view" },
];

export function hasPermission(userPermissions: readonly string[], required: PermissionKey): boolean {
  if (userPermissions.includes(required)) return true;
  // Backward-compatibility bridge for previously saved custom Role docs before granular permissions were introduced
  if (required === "view_activity_logs" && userPermissions.includes("view")) return true;
  if (required === "view_passenger_documents" && userPermissions.includes("access_private_docs")) return true;
  return false;
}
