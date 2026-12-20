import type { Model } from "mongoose";
import { revalidatePath } from "next/cache";
import {
  Role,
  ActivityLog,
  HomepageSection,
  Banner,
  Service,
  PageContent,
  SEOSettings,
  Navigation,
  HajjPackage,
  HajjRegistration,
  UmrahPackage,
  CustomPackageRequest,
  Country,
  VisaInformation,
  OverseasJob,
  JobApplication,
  VerificationLink,
  HelpDesk,
  CorporateClient,
  EmployerDemand,
  Airline,
  AirTicket,
  TourPackage,
  MedicalService,
  BookingRequest,
  Inquiry,
  TeamMember,
  GalleryAlbum,
  Video,
  Review,
  SuccessStory,
  Accreditation,
} from "@/models";

export interface ResourceConfig {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  label: string;
  searchFields: string[];
  defaultSort: Record<string, 1 | -1>;
  autoSlugFrom?: string;
  readOnly?: boolean;
  revalidatePaths: string[];
}

export const ADMIN_RESOURCES: Record<string, ResourceConfig> = {
  roles: {
    model: Role,
    label: "Roles & Permissions",
    searchFields: ["name", "slug"],
    defaultSort: { createdAt: 1 },
    revalidatePaths: [],
  },
  homepage: {
    model: HomepageSection,
    label: "Homepage Sections",
    searchFields: ["sectionKey", "title.en", "title.bn"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en", "/bn"],
  },
  banners: {
    model: Banner,
    label: "Banners & Sliders",
    searchFields: ["heading.en", "heading.bn", "badgeText.en"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en", "/bn"],
  },
  services: {
    model: Service,
    label: "Quick Services",
    searchFields: ["slug", "title.en", "title.bn"],
    defaultSort: { displayOrder: 1 },
    autoSlugFrom: "title.en",
    revalidatePaths: ["/en", "/bn"],
  },
  "hajj-packages": {
    model: HajjPackage,
    label: "Hajj Packages",
    searchFields: ["title.en", "title.bn", "packageCode", "hajjYear"],
    defaultSort: { displayOrder: 1, createdAt: -1 },
    autoSlugFrom: "title.en",
    revalidatePaths: ["/en", "/bn", "/en/hajj", "/bn/hajj"],
  },
  "hajj-registrations": {
    model: HajjRegistration,
    label: "Hajj Registrations",
    searchFields: ["referenceNumber", "fullName", "phone", "district"],
    defaultSort: { createdAt: -1 },
    revalidatePaths: [],
  },
  "umrah-packages": {
    model: UmrahPackage,
    label: "Umrah Packages",
    searchFields: ["title.en", "title.bn", "category"],
    defaultSort: { displayOrder: 1, createdAt: -1 },
    autoSlugFrom: "title.en",
    revalidatePaths: ["/en", "/bn", "/en/umrah", "/bn/umrah"],
  },
  "custom-requests": {
    model: CustomPackageRequest,
    label: "Custom Package Requests",
    searchFields: ["referenceNumber", "fullName", "phone", "packageType"],
    defaultSort: { createdAt: -1 },
    revalidatePaths: [],
  },
  countries: {
    model: Country,
    label: "Countries",
    searchFields: ["name.en", "name.bn", "slug", "code"],
    defaultSort: { displayOrder: 1 },
    autoSlugFrom: "name.en",
    revalidatePaths: ["/en/visa", "/bn/visa", "/en/visa/verification", "/bn/visa/verification"],
  },
  "visa-info": {
    model: VisaInformation,
    label: "Visa Information",
    searchFields: ["countrySlug", "title.en", "title.bn"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en/visa", "/bn/visa"],
  },
  jobs: {
    model: OverseasJob,
    label: "Overseas Jobs",
    searchFields: ["title.en", "title.bn", "countrySlug", "employerName.en"],
    defaultSort: { displayOrder: 1, createdAt: -1 },
    autoSlugFrom: "title.en",
    revalidatePaths: ["/en/visa", "/bn/visa"],
  },
  "job-applications": {
    model: JobApplication,
    label: "Job Applications",
    searchFields: ["referenceNumber", "applicantName", "mobile", "jobTitle", "countrySlug"],
    defaultSort: { createdAt: -1 },
    revalidatePaths: [],
  },
  verifications: {
    model: VerificationLink,
    label: "Verification Links",
    searchFields: ["serviceName.en", "serviceName.bn", "countrySlug", "portalUrl", "sourceReference"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en/visa/verification", "/bn/visa/verification", "/en/visa", "/bn/visa"],
  },
  "help-desk": {
    model: HelpDesk,
    label: "Passenger Help Desk",
    searchFields: ["question.en", "question.bn", "category"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en/visa/help-desk", "/bn/visa/help-desk"],
  },
  "corporate-clients": {
    model: CorporateClient,
    label: "Corporate Clients",
    searchFields: ["companyName", "country.en", "industry.en"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en/visa/corporate-clients", "/bn/visa/corporate-clients"],
  },
  "employer-demands": {
    model: EmployerDemand,
    label: "Employer Demands",
    searchFields: ["referenceNumber", "companyName", "country", "contactPerson", "jobCategory"],
    defaultSort: { createdAt: -1 },
    revalidatePaths: [],
  },
  airlines: {
    model: Airline,
    label: "Airlines",
    searchFields: ["name.en", "code", "country"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en/air-tickets", "/bn/air-tickets"],
  },
  "air-tickets": {
    model: AirTicket,
    label: "Air Tickets & Special Fares",
    searchFields: ["airlineName.en", "airlineCode", "route", "origin", "destination", "category"],
    defaultSort: { displayOrder: 1, createdAt: -1 },
    revalidatePaths: ["/en/air-tickets", "/bn/air-tickets"],
  },
  "tour-packages": {
    model: TourPackage,
    label: "Tour Packages",
    searchFields: ["title.en", "title.bn", "destination.en", "route", "category"],
    defaultSort: { displayOrder: 1, createdAt: -1 },
    autoSlugFrom: "title.en",
    revalidatePaths: ["/en", "/bn", "/en/tours", "/bn/tours"],
  },
  "medical-support": {
    model: MedicalService,
    label: "Medical Support Services",
    searchFields: ["title.en", "title.bn", "serviceType"],
    defaultSort: { displayOrder: 1 },
    autoSlugFrom: "title.en",
    revalidatePaths: ["/en/medical-support", "/bn/medical-support"],
  },
  bookings: {
    model: BookingRequest,
    label: "Booking Requests",
    searchFields: ["referenceNumber", "customerName", "phone", "itemTitle", "bookingType"],
    defaultSort: { createdAt: -1 },
    revalidatePaths: [],
  },
  inquiries: {
    model: Inquiry,
    label: "General Inquiries",
    searchFields: ["referenceNumber", "name", "phone", "subject", "message"],
    defaultSort: { createdAt: -1 },
    revalidatePaths: [],
  },
  team: {
    model: TeamMember,
    label: "Management Board",
    searchFields: ["name.en", "name.bn", "designation.en", "roleKey"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en/company", "/bn/company", "/en/company/management", "/bn/company/management"],
  },
  albums: {
    model: GalleryAlbum,
    label: "Photo Gallery Albums",
    searchFields: ["title.en", "title.bn", "category"],
    defaultSort: { displayOrder: 1 },
    autoSlugFrom: "title.en",
    revalidatePaths: ["/en/company/gallery", "/bn/company/gallery"],
  },
  videos: {
    model: Video,
    label: "Video Gallery",
    searchFields: ["title.en", "title.bn", "category", "platform"],
    defaultSort: { displayOrder: 1, createdAt: -1 },
    revalidatePaths: ["/en", "/bn", "/en/company/videos", "/bn/company/videos"],
  },
  reviews: {
    model: Review,
    label: "Reviews & Testimonials",
    searchFields: ["authorName", "authorLocation", "category", "quote.en"],
    defaultSort: { displayOrder: 1, createdAt: -1 },
    revalidatePaths: ["/en/hajj/history", "/bn/hajj/history", "/en/umrah/reviews", "/bn/umrah/reviews", "/en/company", "/bn/company"],
  },
  "success-stories": {
    model: SuccessStory,
    label: "Success Stories",
    searchFields: ["title.en", "country", "workerName"],
    defaultSort: { displayOrder: 1, createdAt: -1 },
    autoSlugFrom: "title.en",
    revalidatePaths: ["/en/visa/success-history", "/bn/visa/success-history"],
  },
  accreditations: {
    model: Accreditation,
    label: "Licenses & Accreditations",
    searchFields: ["shortCode", "name.en", "licenseNumber"],
    defaultSort: { displayOrder: 1 },
    revalidatePaths: ["/en", "/bn", "/en/company", "/bn/company"],
  },
  "page-content": {
    model: PageContent,
    label: "Page Content & Translations",
    searchFields: ["pageKey", "sectionKey", "title.en", "title.bn"],
    defaultSort: { pageKey: 1, sectionKey: 1 },
    revalidatePaths: ["/en", "/bn", "/en/hajj", "/bn/hajj", "/en/umrah", "/bn/umrah", "/en/company", "/bn/company", "/en/medical-support", "/bn/medical-support", "/en/air-tickets", "/bn/air-tickets"],
  },
  navigation: {
    model: Navigation,
    label: "Menu & Footer Navigation",
    searchFields: ["label.en", "label.bn", "href", "location"],
    defaultSort: { location: 1, displayOrder: 1 },
    revalidatePaths: ["/en", "/bn"],
  },
  seo: {
    model: SEOSettings,
    label: "SEO Settings",
    searchFields: ["routeKey", "metaTitle.en", "canonicalPath"],
    defaultSort: { routeKey: 1 },
    revalidatePaths: ["/en", "/bn", "/sitemap.xml"],
  },
  "activity-logs": {
    model: ActivityLog,
    label: "Activity Logs",
    searchFields: ["actorEmail", "action", "module", "summary"],
    defaultSort: { createdAt: -1 },
    readOnly: true,
    revalidatePaths: [],
  },
};

export function triggerRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
      if (p === "/en" || p === "/bn") {
        revalidatePath(p, "layout");
      }
    } catch {
      // Ignore during non-Next test runner execution
    }
  }
}
