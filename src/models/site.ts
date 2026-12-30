import mongoose, { Schema, type Model, type Document } from "mongoose";
import { LocalizedTextSchema } from "./shared";

export interface IWebsiteSettings extends Document {
  key: string;
  companyName: { en: string; bn: string };
  tagline: { en: string; bn: string };
  logoUrl: string;
  shukranLogoUrl: string;
  shukranLogoAlt: { en: string; bn: string };
  separaLogoUrl: string;
  separaLogoAlt: { en: string; bn: string };
  customFaviconEnabled: boolean;
  faviconVersion: string;
  introLoaderEnabled: boolean;
  introLoaderMaxMs: number;
  defaultHajjYear: string;
  hotline: string;
  whatsappNumber: string;
  email: string;
  headOfficeAddress: { en: string; bn: string };
  officeHours: { en: string; bn: string };
  googleMapEmbedUrl: string;
  googleMapDirectionsUrl: string;
  officeRouteVideoUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  whatsappDefaultMessage: { en: string; bn: string };
  whatsappButtonLabel: { en: string; bn: string };
  footerDisclaimer: { en: string; bn: string };
  copyrightText: { en: string; bn: string };
  whatsappClicksCount: number;
  blogSeeded?: boolean;
  pilgrimageV2Seeded?: boolean;
}

const WebsiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    companyName: { type: LocalizedTextSchema, default: () => ({}) },
    tagline: { type: LocalizedTextSchema, default: () => ({}) },
    logoUrl: { type: String, default: "/images/brand/shukran-separa-logo.png" },
    shukranLogoUrl: { type: String, default: "/images/brand/shukran-logo.png" },
    shukranLogoAlt: {
      type: LocalizedTextSchema,
      default: () => ({ en: "Shukran Air International", bn: "শুকরান এয়ার ইন্টারন্যাশনাল" }),
    },
    separaLogoUrl: { type: String, default: "/images/brand/separa-logo.png" },
    separaLogoAlt: {
      type: LocalizedTextSchema,
      default: () => ({ en: "SEPARA Overseas (RL-2445)", bn: "সিপারা ওভারসিজ (RL-2445)" }),
    },
    customFaviconEnabled: { type: Boolean, default: false },
    faviconVersion: { type: String, default: "1" },
    introLoaderEnabled: { type: Boolean, default: true },
    introLoaderMaxMs: { type: Number, default: 650 },
    defaultHajjYear: { type: String, default: "2028" },
    hotline: { type: String, default: "+880 1805-051199" },
    whatsappNumber: { type: String, default: "+8801805051199" },
    email: { type: String, default: "info@separa.com.bd" },
    headOfficeAddress: { type: LocalizedTextSchema, default: () => ({}) },
    officeHours: { type: LocalizedTextSchema, default: () => ({}) },
    googleMapEmbedUrl: { type: String, default: "" },
    googleMapDirectionsUrl: { type: String, default: "" },
    officeRouteVideoUrl: { type: String, default: "" },
    facebookUrl: { type: String, default: "" },
    youtubeUrl: { type: String, default: "" },
    whatsappDefaultMessage: { type: LocalizedTextSchema, default: () => ({}) },
    whatsappButtonLabel: {
      type: LocalizedTextSchema,
      default: () => ({ en: "WhatsApp", bn: "হোয়াটসঅ্যাপ" }),
    },
    footerDisclaimer: { type: LocalizedTextSchema, default: () => ({}) },
    copyrightText: { type: LocalizedTextSchema, default: () => ({}) },
    whatsappClicksCount: { type: Number, default: 0 },
    blogSeeded: { type: Boolean, default: false },
    pilgrimageV2Seeded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface INavigationItem {
  label: { en: string; bn: string };
  href: string;
  location: "header" | "footer" | "footer-quick-link";
  iconName?: string;
  linkType?: "internal" | "external" | "unavailable";
  openInNewTab?: boolean;
  lastVerifiedDate?: Date | null;
  sourceReference?: string;
  availabilityNote?: { en: string; bn: string };
  displayOrder: number;
  isActive: boolean;
  children: Array<{
    label: { en: string; bn: string };
    href: string;
    description?: { en: string; bn: string };
    displayOrder: number;
  }>;
}

const NavigationSchema = new Schema<INavigationItem & Document>(
  {
    label: { type: LocalizedTextSchema, required: true },
    href: { type: String, required: true },
    location: {
      type: String,
      enum: ["header", "footer", "footer-quick-link"],
      default: "header",
      index: true,
    },
    iconName: { type: String, default: "ShieldCheck" },
    linkType: {
      type: String,
      enum: ["internal", "external", "unavailable"],
      default: "internal",
    },
    openInNewTab: { type: Boolean, default: false },
    lastVerifiedDate: { type: Date, default: null },
    sourceReference: { type: String, default: "" },
    availabilityNote: { type: LocalizedTextSchema, default: () => ({}) },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true },
    children: {
      type: [
        {
          label: { type: LocalizedTextSchema, required: true },
          href: { type: String, required: true },
          description: { type: LocalizedTextSchema, default: () => ({}) },
          displayOrder: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export interface IHomepageSection extends Document {
  sectionKey: string;
  title: { en: string; bn: string };
  subtitle: { en: string; bn: string };
  isVisible: boolean;
  displayOrder: number;
  config?: Record<string, unknown>;
}

const HomepageSectionSchema = new Schema<IHomepageSection>(
  {
    sectionKey: { type: String, required: true, unique: true },
    title: { type: LocalizedTextSchema, default: () => ({}) },
    subtitle: { type: LocalizedTextSchema, default: () => ({}) },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0, index: true },
    config: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export interface IBanner extends Document {
  serviceKey?: "hajj" | "umrah" | "visa" | "air-tickets" | "tours" | "medical";
  heading: { en: string; bn: string };
  description: { en: string; bn: string };
  badgeText: { en: string; bn: string };
  desktopImage: string;
  mobileImage: string;
  focalPosition?: "center" | "top" | "bottom" | "left" | "right";
  overlayColor?: string;
  overlayOpacity?: number;
  primaryCtaLabel: { en: string; bn: string };
  primaryCtaUrl: string;
  secondaryCtaLabel: { en: string; bn: string };
  secondaryCtaUrl: string;
  whatsappMessage: { en: string; bn: string };
  displayOrder: number;
  isActive: boolean;
  startsAt?: Date | null;
  endsAt?: Date | null;
}

const BannerSchema = new Schema<IBanner>(
  {
    serviceKey: {
      type: String,
      enum: ["hajj", "umrah", "visa", "air-tickets", "tours", "medical"],
      default: "hajj",
    },
    heading: { type: LocalizedTextSchema, required: true },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    badgeText: { type: LocalizedTextSchema, default: () => ({}) },
    desktopImage: { type: String, required: true },
    mobileImage: { type: String, default: "" },
    focalPosition: {
      type: String,
      enum: ["center", "top", "bottom", "left", "right"],
      default: "center",
    },
    overlayColor: { type: String, default: "#062B5B" },
    overlayOpacity: { type: Number, default: 0.55, min: 0.1, max: 0.9 },
    primaryCtaLabel: { type: LocalizedTextSchema, default: () => ({ en: "Explore Packages", bn: "প্যাকেজ দেখুন" }) },
    primaryCtaUrl: { type: String, default: "/hajj" },
    secondaryCtaLabel: { type: LocalizedTextSchema, default: () => ({ en: "WhatsApp Inquiry", bn: "হোয়াটসঅ্যাপ জিজ্ঞাসা" }) },
    secondaryCtaUrl: { type: String, default: "whatsapp" },
    whatsappMessage: { type: LocalizedTextSchema, default: () => ({}) },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export interface IService extends Document {
  slug: string;
  placement: "quick-grid" | "hero-shortcut";
  serviceKey?: string;
  isMandatory?: boolean;
  gridPosition: number;
  gridRow: 1 | 2 | 3 | 4;
  title: { en: string; bn: string };
  description: { en: string; bn: string };
  imageUrl: string;
  iconName: string;
  href: string;
  isFullWidth: boolean;
  isPublished: boolean;
  displayOrder: number;
}

const ServiceSchema = new Schema<IService>(
  {
    slug: { type: String, required: true, unique: true },
    placement: {
      type: String,
      enum: ["quick-grid", "hero-shortcut"],
      default: "quick-grid",
      index: true,
    },
    serviceKey: { type: String, default: "" },
    isMandatory: { type: Boolean, default: false },
    gridPosition: { type: Number, default: 1 },
    gridRow: { type: Number, enum: [1, 2, 3, 4], default: 1 },
    title: { type: LocalizedTextSchema, required: true },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    imageUrl: { type: String, default: "" },
    iconName: { type: String, default: "Compass" },
    href: { type: String, required: true },
    isFullWidth: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export interface IPageContent extends Document {
  pageKey: string;
  sectionKey: string;
  title: { en: string; bn: string };
  subtitle: { en: string; bn: string };
  body: { en: string; bn: string };
  highlights: Array<{ title: { en: string; bn: string }; description: { en: string; bn: string }; icon?: string }>;
  imageUrl?: string;
  isPublished: boolean;
}

const PageContentSchema = new Schema<IPageContent>(
  {
    pageKey: { type: String, required: true, index: true },
    sectionKey: { type: String, required: true },
    title: { type: LocalizedTextSchema, default: () => ({}) },
    subtitle: { type: LocalizedTextSchema, default: () => ({}) },
    body: { type: LocalizedTextSchema, default: () => ({}) },
    highlights: {
      type: [
        {
          title: { type: LocalizedTextSchema, default: () => ({}) },
          description: { type: LocalizedTextSchema, default: () => ({}) },
          icon: { type: String, default: "CheckCircle2" },
        },
      ],
      default: [],
    },
    imageUrl: { type: String, default: "" },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

PageContentSchema.index({ pageKey: 1, sectionKey: 1 }, { unique: true });

export interface ISEOSettings extends Document {
  routeKey: string;
  metaTitle: { en: string; bn: string };
  metaDescription: { en: string; bn: string };
  keywords: { en: string; bn: string };
  ogImage: string;
  canonicalPath: string;
  noIndex: boolean;
}

const SEOSettingsSchema = new Schema<ISEOSettings>(
  {
    routeKey: { type: String, required: true, unique: true },
    metaTitle: { type: LocalizedTextSchema, default: () => ({}) },
    metaDescription: { type: LocalizedTextSchema, default: () => ({}) },
    keywords: { type: LocalizedTextSchema, default: () => ({}) },
    ogImage: { type: String, default: "" },
    canonicalPath: { type: String, default: "" },
    noIndex: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IPageSectionConfig {
  sectionKey: string;
  heading: { en: string; bn: string };
  subtitle: { en: string; bn: string };
  bodyHtml: { en: string; bn: string };
  imageUrl: string;
  imageCaption: { en: string; bn: string };
  imageAlt: { en: string; bn: string };
  backgroundImageUrl: string;
  displayOrder: number;
  isVisible: boolean;
  ctaLabel: { en: string; bn: string };
  ctaUrl: string;
}

export interface IPageConfig extends Document {
  pageKey: string;
  routePath: string;
  title: { en: string; bn: string };
  heading: { en: string; bn: string };
  subtitle: { en: string; bn: string };
  description: { en: string; bn: string };
  status: "draft" | "published";
  isPublished: boolean;
  hero: {
    desktopImage: string;
    mobileImage: string;
    focalPosition: "center" | "top" | "bottom" | "left" | "right";
    overlayColor: string;
    overlayOpacity: number;
    badgeText: { en: string; bn: string };
    heading: { en: string; bn: string };
    description: { en: string; bn: string };
    primaryCtaLabel: { en: string; bn: string };
    primaryCtaUrl: string;
    secondaryCtaLabel: { en: string; bn: string };
    secondaryCtaUrl: string;
  };
  searchConfig: {
    enabled: boolean;
    serviceKey: "hajj" | "umrah" | "visa" | "air-tickets" | "tours" | "medical";
    searchButtonLabel: { en: string; bn: string };
    supportedFilters: string[];
    defaultFilters: Record<string, string>;
    fieldLabels: Record<string, { en: string; bn: string }>;
    fieldPlaceholders: Record<string, { en: string; bn: string }>;
  };
  sections: IPageSectionConfig[];
  seo: {
    metaTitle: { en: string; bn: string };
    metaDescription: { en: string; bn: string };
    canonicalPath: string;
    ogImage: string;
    ogAlt: { en: string; bn: string };
  };
  draftSnapshot?: Record<string, unknown> | null;
  hasUnpublishedChanges: boolean;
  publishedAt?: Date | null;
}

const PageSectionConfigSchema = new Schema<IPageSectionConfig>(
  {
    sectionKey: { type: String, required: true },
    heading: { type: LocalizedTextSchema, default: () => ({}) },
    subtitle: { type: LocalizedTextSchema, default: () => ({}) },
    bodyHtml: { type: LocalizedTextSchema, default: () => ({}) },
    imageUrl: { type: String, default: "" },
    imageCaption: { type: LocalizedTextSchema, default: () => ({}) },
    imageAlt: { type: LocalizedTextSchema, default: () => ({}) },
    backgroundImageUrl: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    ctaLabel: { type: LocalizedTextSchema, default: () => ({}) },
    ctaUrl: { type: String, default: "" },
  },
  { _id: false }
);

const PageConfigSchema = new Schema<IPageConfig>(
  {
    pageKey: { type: String, required: true, unique: true, trim: true },
    routePath: { type: String, required: true },
    title: { type: LocalizedTextSchema, default: () => ({}) },
    heading: { type: LocalizedTextSchema, default: () => ({}) },
    subtitle: { type: LocalizedTextSchema, default: () => ({}) },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    isPublished: { type: Boolean, default: true, index: true },
    hero: {
      desktopImage: { type: String, default: "" },
      mobileImage: { type: String, default: "" },
      focalPosition: {
        type: String,
        enum: ["center", "top", "bottom", "left", "right"],
        default: "center",
      },
      overlayColor: { type: String, default: "#062B5B" },
      overlayOpacity: { type: Number, default: 0.56, min: 0.1, max: 0.9 },
      badgeText: { type: LocalizedTextSchema, default: () => ({}) },
      heading: { type: LocalizedTextSchema, default: () => ({}) },
      description: { type: LocalizedTextSchema, default: () => ({}) },
      primaryCtaLabel: { type: LocalizedTextSchema, default: () => ({}) },
      primaryCtaUrl: { type: String, default: "" },
      secondaryCtaLabel: { type: LocalizedTextSchema, default: () => ({}) },
      secondaryCtaUrl: { type: String, default: "" },
    },
    searchConfig: {
      enabled: { type: Boolean, default: true },
      serviceKey: {
        type: String,
        enum: ["hajj", "umrah", "visa", "air-tickets", "tours", "medical"],
        default: "hajj",
      },
      searchButtonLabel: { type: LocalizedTextSchema, default: () => ({ en: "Search", bn: "খুঁজুন" }) },
      supportedFilters: { type: [String], default: [] },
      defaultFilters: { type: Schema.Types.Mixed, default: {} },
      fieldLabels: { type: Schema.Types.Mixed, default: {} },
      fieldPlaceholders: { type: Schema.Types.Mixed, default: {} },
    },
    sections: { type: [PageSectionConfigSchema], default: [] },
    seo: {
      metaTitle: { type: LocalizedTextSchema, default: () => ({}) },
      metaDescription: { type: LocalizedTextSchema, default: () => ({}) },
      canonicalPath: { type: String, default: "" },
      ogImage: { type: String, default: "" },
      ogAlt: { type: LocalizedTextSchema, default: () => ({}) },
    },
    draftSnapshot: { type: Schema.Types.Mixed, default: null },
    hasUnpublishedChanges: { type: Boolean, default: false },
    publishedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

export interface IFaviconBundle extends Document {
  key: "draft" | "published";
  version: string;
  sourceName: string;
  mimeType: string;
  assets: {
    "favicon.ico": Buffer;
    "favicon-16x16.png": Buffer;
    "favicon-32x32.png": Buffer;
    "favicon-48x48.png": Buffer;
    "apple-touch-icon.png": Buffer;
    "icon-192x192.png": Buffer;
    "icon-512x512.png": Buffer;
  };
}

const FaviconBundleSchema = new Schema<IFaviconBundle>(
  {
    key: { type: String, enum: ["draft", "published"], required: true, unique: true },
    version: { type: String, required: true, default: "1" },
    sourceName: { type: String, default: "" },
    mimeType: { type: String, default: "image/png" },
    assets: {
      "favicon.ico": { type: Buffer, required: true },
      "favicon-16x16.png": { type: Buffer, required: true },
      "favicon-32x32.png": { type: Buffer, required: true },
      "favicon-48x48.png": { type: Buffer, required: true },
      "apple-touch-icon.png": { type: Buffer, required: true },
      "icon-192x192.png": { type: Buffer, required: true },
      "icon-512x512.png": { type: Buffer, required: true },
    },
  },
  { timestamps: true }
);

export const WebsiteSettings: Model<IWebsiteSettings> =
  mongoose.models.WebsiteSettings || mongoose.model<IWebsiteSettings>("WebsiteSettings", WebsiteSettingsSchema);
export const FaviconBundle: Model<IFaviconBundle> =
  mongoose.models.FaviconBundle || mongoose.model<IFaviconBundle>("FaviconBundle", FaviconBundleSchema);
export const Navigation: Model<INavigationItem & Document> =
  mongoose.models.Navigation || mongoose.model<INavigationItem & Document>("Navigation", NavigationSchema);
export const HomepageSection: Model<IHomepageSection> =
  mongoose.models.HomepageSection || mongoose.model<IHomepageSection>("HomepageSection", HomepageSectionSchema);
export const Banner: Model<IBanner> =
  mongoose.models.Banner || mongoose.model<IBanner>("Banner", BannerSchema);
export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>("Service", ServiceSchema);
export const PageContent: Model<IPageContent> =
  mongoose.models.PageContent || mongoose.model<IPageContent>("PageContent", PageContentSchema);
export const SEOSettings: Model<ISEOSettings> =
  mongoose.models.SEOSettings || mongoose.model<ISEOSettings>("SEOSettings", SEOSettingsSchema);
export const PageConfig: Model<IPageConfig> =
  mongoose.models.PageConfig || mongoose.model<IPageConfig>("PageConfig", PageConfigSchema);
