import mongoose, { Schema, type Model, type Document } from "mongoose";
import { LocalizedTextSchema } from "./shared";

export interface IWebsiteSettings extends Document {
  key: string;
  companyName: { en: string; bn: string };
  tagline: { en: string; bn: string };
  logoUrl: string;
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
  footerDisclaimer: { en: string; bn: string };
  copyrightText: { en: string; bn: string };
  whatsappClicksCount: number;
}

const WebsiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    companyName: { type: LocalizedTextSchema, default: () => ({}) },
    tagline: { type: LocalizedTextSchema, default: () => ({}) },
    logoUrl: { type: String, default: "/images/brand/shukran-separa-logo.png" },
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
    footerDisclaimer: { type: LocalizedTextSchema, default: () => ({}) },
    copyrightText: { type: LocalizedTextSchema, default: () => ({}) },
    whatsappClicksCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export interface INavigationItem {
  label: { en: string; bn: string };
  href: string;
  location: "header" | "footer";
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
    location: { type: String, enum: ["header", "footer"], default: "header", index: true },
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
  heading: { en: string; bn: string };
  description: { en: string; bn: string };
  badgeText: { en: string; bn: string };
  desktopImage: string;
  mobileImage: string;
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
    heading: { type: LocalizedTextSchema, required: true },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    badgeText: { type: LocalizedTextSchema, default: () => ({}) },
    desktopImage: { type: String, required: true },
    mobileImage: { type: String, default: "" },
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

export const WebsiteSettings: Model<IWebsiteSettings> =
  mongoose.models.WebsiteSettings || mongoose.model<IWebsiteSettings>("WebsiteSettings", WebsiteSettingsSchema);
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
