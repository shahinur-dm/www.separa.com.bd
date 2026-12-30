import mongoose, { Schema, type Model, type Document } from "mongoose";
import { LocalizedTextSchema, LocalizedListSchema, INQUIRY_STATUSES, type InquiryStatus } from "./shared";

export interface IHajjPackage extends Document {
  title: { en: string; bn: string };
  slug: string;
  packageCode: string;
  hajjYear: string;
  durationDays: number;
  departureDate?: Date | null;
  returnDate?: Date | null;
  airline: { en: string; bn: string };
  flightDetails: { en: string; bn: string };
  makkahHotel: { en: string; bn: string };
  madinahHotel: { en: string; bn: string };
  makkahDistanceMeters: number;
  madinahDistanceMeters: number;
  hotelRating: number;
  roomSharing: { en: string; bn: string };
  mealPlan: { en: string; bn: string };
  transportation: { en: string; bn: string };
  includedServices: { en: string[]; bn: string[] };
  excludedServices: { en: string[]; bn: string[] };
  price: number;
  standardPrice?: number | null;
  premiumPriceNote?: { en: string; bn: string };
  standardPriceNote?: { en: string; bn: string };
  expectedDateLabel?: { en: string; bn: string };
  tierBadge?: { en: string; bn: string };
  tierSubtitle?: { en: string; bn: string };
  tierColor?: "blue" | "emerald" | "purple" | "amber";
  hotelDistanceMakkahText?: { en: string; bn: string };
  hotelDistanceMadinahText?: { en: string; bn: string };
  flightsUpText?: { en: string; bn: string };
  flightsDownText?: { en: string; bn: string };
  specialServicesSummary?: { en: string; bn: string };
  highlights?: { en: string[]; bn: string[] };
  itinerarySummary?: { en: string; bn: string };
  currency: string;
  availabilityText: { en: string; bn: string };
  availableSeats: number;
  terms: { en: string; bn: string };
  coverImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  isDemo: boolean;
}

const HajjPackageSchema = new Schema<IHajjPackage>(
  {
    title: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    packageCode: { type: String, default: "HAJJ-PKG" },
    hajjYear: { type: String, default: "2028", index: true },
    durationDays: { type: Number, required: true, min: 1 },
    departureDate: { type: Date, default: null },
    returnDate: { type: Date, default: null },
    airline: { type: LocalizedTextSchema, default: () => ({}) },
    flightDetails: { type: LocalizedTextSchema, default: () => ({}) },
    makkahHotel: { type: LocalizedTextSchema, default: () => ({}) },
    madinahHotel: { type: LocalizedTextSchema, default: () => ({}) },
    makkahDistanceMeters: { type: Number, default: 750 },
    madinahDistanceMeters: { type: Number, default: 750 },
    hotelRating: { type: Number, default: 4, min: 1, max: 5 },
    roomSharing: { type: LocalizedTextSchema, default: () => ({}) },
    mealPlan: { type: LocalizedTextSchema, default: () => ({}) },
    transportation: { type: LocalizedTextSchema, default: () => ({}) },
    includedServices: { type: LocalizedListSchema, default: () => ({}) },
    excludedServices: { type: LocalizedListSchema, default: () => ({}) },
    price: { type: Number, required: true, min: 0 },
    standardPrice: { type: Number, default: null, min: 0 },
    premiumPriceNote: { type: LocalizedTextSchema, default: () => ({}) },
    standardPriceNote: { type: LocalizedTextSchema, default: () => ({}) },
    expectedDateLabel: { type: LocalizedTextSchema, default: () => ({}) },
    tierBadge: { type: LocalizedTextSchema, default: () => ({}) },
    tierSubtitle: { type: LocalizedTextSchema, default: () => ({}) },
    tierColor: { type: String, enum: ["blue", "emerald", "purple", "amber"], default: "blue" },
    hotelDistanceMakkahText: { type: LocalizedTextSchema, default: () => ({}) },
    hotelDistanceMadinahText: { type: LocalizedTextSchema, default: () => ({}) },
    flightsUpText: { type: LocalizedTextSchema, default: () => ({}) },
    flightsDownText: { type: LocalizedTextSchema, default: () => ({}) },
    specialServicesSummary: { type: LocalizedTextSchema, default: () => ({}) },
    highlights: { type: LocalizedListSchema, default: () => ({}) },
    itinerarySummary: { type: LocalizedTextSchema, default: () => ({}) },
    currency: { type: String, default: "BDT" },
    availabilityText: { type: LocalizedTextSchema, default: () => ({}) },
    availableSeats: { type: Number, default: 40 },
    terms: { type: LocalizedTextSchema, default: () => ({}) },
    coverImage: { type: String, default: "" },
    galleryImages: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const HAJJ_LIFECYCLE_STATUSES = [
  "Pre-Registered",
  "Registered",
  "Processing",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;

export type HajjLifecycleStatus = (typeof HAJJ_LIFECYCLE_STATUSES)[number];

export interface IHajjRegistration extends Document {
  referenceNumber: string;
  stepStage: "pre-registration" | "final-registration" | "post-registration";
  hajjYear: string;
  officialTrackingNumber: string;
  fullName: string;
  phone: string;
  email: string;
  photoUrl: string;
  nidNumber: string;
  nidLast4?: string;
  passportNumber: string;
  passportMasked: string;
  passportLast4?: string;
  passportExpiryDate?: Date | null;
  district: string;
  customerType: "Direct" | "Agent";
  agentId?: mongoose.Types.ObjectId | null;
  agentName: string;
  packageId?: mongoose.Types.ObjectId | null;
  packageSlug?: string;
  packageTitle: string;
  agreedPricePaisa: number;
  totalPaidPaisa: number;
  outstandingPaisa: number;
  invoiceId?: mongoose.Types.ObjectId | null;
  nextInstallmentDate?: Date | null;
  lifecycleStatus: HajjLifecycleStatus;
  visaStatus: "Pending" | "Biometric Done" | "Submitted" | "Issued" | "Not Applicable";
  flightReference: string;
  flightDate?: Date | null;
  hotelAllotment: string;
  minaCampInfo: string;
  biometricStatus: string;
  vaccinationStatus: string;
  customFields: Record<string, string>;
  installmentSchedule: Array<{
    milestone: string;
    dueDate?: Date | null;
    amountPaisa: number;
    status: "Scheduled" | "Paid" | "Overdue";
  }>;
  dossierTimeline: Array<{
    event: string;
    detail: string;
    actorEmail: string;
    createdAt: Date;
  }>;
  notes: string;
  consentGiven: boolean;
  consentAt: Date;
  privateDocumentIds: mongoose.Types.ObjectId[];
  status: InquiryStatus;
  adminNotes: string;
  sourcePage: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const HajjRegistrationSchema = new Schema<IHajjRegistration>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    stepStage: {
      type: String,
      enum: ["pre-registration", "final-registration", "post-registration"],
      default: "pre-registration",
      index: true,
    },
    hajjYear: { type: String, default: "2028", index: true },
    officialTrackingNumber: { type: String, default: "", trim: true },
    fullName: { type: String, required: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, default: "", trim: true },
    photoUrl: { type: String, default: "" },
    nidNumber: { type: String, default: "" },
    nidLast4: { type: String, default: "" },
    passportNumber: { type: String, default: "", uppercase: true, trim: true },
    passportMasked: { type: String, default: "" },
    passportLast4: { type: String, default: "" },
    passportExpiryDate: { type: Date, default: null },
    district: { type: String, default: "" },
    customerType: { type: String, enum: ["Direct", "Agent"], default: "Direct", index: true },
    agentId: { type: Schema.Types.ObjectId, ref: "Agent", default: null, index: true },
    agentName: { type: String, default: "" },
    packageId: { type: Schema.Types.ObjectId, ref: "HajjPackage", default: null },
    packageSlug: { type: String, default: "" },
    packageTitle: { type: String, default: "" },
    agreedPricePaisa: { type: Number, default: 0, min: 0 },
    totalPaidPaisa: { type: Number, default: 0, min: 0 },
    outstandingPaisa: { type: Number, default: 0, min: 0 },
    invoiceId: { type: Schema.Types.ObjectId, ref: "FinancialInvoice", default: null, index: true },
    nextInstallmentDate: { type: Date, default: null },
    lifecycleStatus: {
      type: String,
      enum: HAJJ_LIFECYCLE_STATUSES,
      default: "Pre-Registered",
      index: true,
    },
    visaStatus: {
      type: String,
      enum: ["Pending", "Biometric Done", "Submitted", "Issued", "Not Applicable"],
      default: "Pending",
      index: true,
    },
    flightReference: { type: String, default: "" },
    flightDate: { type: Date, default: null },
    hotelAllotment: { type: String, default: "" },
    minaCampInfo: { type: String, default: "" },
    biometricStatus: { type: String, default: "Pending" },
    vaccinationStatus: { type: String, default: "Pending" },
    customFields: { type: Schema.Types.Mixed, default: {} },
    installmentSchedule: {
      type: [
        {
          milestone: { type: String, required: true },
          dueDate: { type: Date, default: null },
          amountPaisa: { type: Number, default: 0, min: 0 },
          status: { type: String, enum: ["Scheduled", "Paid", "Overdue"], default: "Scheduled" },
        },
      ],
      default: [],
    },
    dossierTimeline: {
      type: [
        {
          event: { type: String, required: true },
          detail: { type: String, default: "" },
          actorEmail: { type: String, default: "" },
          createdAt: { type: Date, default: () => new Date() },
        },
      ],
      default: [],
    },
    notes: { type: String, default: "" },
    consentGiven: { type: Boolean, required: true },
    consentAt: { type: Date, required: true },
    privateDocumentIds: { type: [Schema.Types.ObjectId], ref: "PrivateDocument", default: [] },
    status: { type: String, enum: INQUIRY_STATUSES, default: "New", index: true },
    adminNotes: { type: String, default: "" },
    sourcePage: { type: String, default: "/hajj/register" },
  },
  { timestamps: true }
);

export interface IHajjQuota extends Document {
  hajjYear: string;
  totalQuota: number;
  confirmedCount: number;
  notes: string;
  updatedByEmail: string;
}

const HajjQuotaSchema = new Schema<IHajjQuota>(
  {
    hajjYear: { type: String, required: true, unique: true, trim: true },
    totalQuota: { type: Number, required: true, min: 0, default: 120 },
    confirmedCount: { type: Number, required: true, min: 0, default: 0 },
    notes: { type: String, default: "" },
    updatedByEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

export interface IUmrahPackage extends Document {
  title: { en: string; bn: string };
  slug: string;
  category: "scheduled" | "14-day" | "monthly" | "family" | "individual" | "ramadan";
  travelMonth: { en: string; bn: string };
  durationDays: number;
  departureDate?: Date | null;
  returnDate?: Date | null;
  airline: { en: string; bn: string };
  flightType: "direct" | "transit";
  flightDetails: { en: string; bn: string };
  makkahHotel: { en: string; bn: string };
  madinahHotel: { en: string; bn: string };
  makkahDistanceMeters: number;
  madinahDistanceMeters: number;
  hotelRating: number;
  breakfastIncluded: boolean;
  lunchIncluded: boolean;
  dinnerIncluded: boolean;
  bengaliMealInfo: { en: string; bn: string };
  umrahTraining: boolean;
  cityTourZiyarah: boolean;
  daeeGuide: boolean;
  giftPack: boolean;
  airportTransfer: boolean;
  visaSupport: boolean;
  includedServices: { en: string[]; bn: string[] };
  excludedServices: { en: string[]; bn: string[] };
  price: number;
  standardPrice?: number | null;
  premiumPriceNote?: { en: string; bn: string };
  standardPriceNote?: { en: string; bn: string };
  expectedDateLabel?: { en: string; bn: string };
  tierBadge?: { en: string; bn: string };
  tierSubtitle?: { en: string; bn: string };
  tierColor?: "blue" | "emerald" | "purple" | "amber";
  makkahDistanceText?: { en: string; bn: string };
  madinahDistanceText?: { en: string; bn: string };
  flightsUpText?: { en: string; bn: string };
  flightsDownText?: { en: string; bn: string };
  specialServicesSummary?: { en: string; bn: string };
  highlights?: { en: string[]; bn: string[] };
  itinerarySummary?: { en: string; bn: string };
  currency: string;
  availableCapacity: number;
  terms: { en: string; bn: string };
  coverImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  isDemo: boolean;
}

const UmrahPackageSchema = new Schema<IUmrahPackage>(
  {
    title: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ["scheduled", "14-day", "monthly", "family", "individual", "ramadan"],
      default: "14-day",
      index: true,
    },
    travelMonth: { type: LocalizedTextSchema, default: () => ({}) },
    durationDays: { type: Number, required: true, min: 1 },
    departureDate: { type: Date, default: null },
    returnDate: { type: Date, default: null },
    airline: { type: LocalizedTextSchema, default: () => ({}) },
    flightType: { type: String, enum: ["direct", "transit"], default: "direct" },
    flightDetails: { type: LocalizedTextSchema, default: () => ({}) },
    makkahHotel: { type: LocalizedTextSchema, default: () => ({}) },
    madinahHotel: { type: LocalizedTextSchema, default: () => ({}) },
    makkahDistanceMeters: { type: Number, default: 750 },
    madinahDistanceMeters: { type: Number, default: 750 },
    hotelRating: { type: Number, default: 4, min: 1, max: 5 },
    breakfastIncluded: { type: Boolean, default: true },
    lunchIncluded: { type: Boolean, default: true },
    dinnerIncluded: { type: Boolean, default: true },
    bengaliMealInfo: { type: LocalizedTextSchema, default: () => ({}) },
    umrahTraining: { type: Boolean, default: true },
    cityTourZiyarah: { type: Boolean, default: true },
    daeeGuide: { type: Boolean, default: true },
    giftPack: { type: Boolean, default: true },
    airportTransfer: { type: Boolean, default: true },
    visaSupport: { type: Boolean, default: true },
    includedServices: { type: LocalizedListSchema, default: () => ({}) },
    excludedServices: { type: LocalizedListSchema, default: () => ({}) },
    price: { type: Number, required: true, min: 0 },
    standardPrice: { type: Number, default: null, min: 0 },
    premiumPriceNote: { type: LocalizedTextSchema, default: () => ({}) },
    standardPriceNote: { type: LocalizedTextSchema, default: () => ({}) },
    expectedDateLabel: { type: LocalizedTextSchema, default: () => ({}) },
    tierBadge: { type: LocalizedTextSchema, default: () => ({}) },
    tierSubtitle: { type: LocalizedTextSchema, default: () => ({}) },
    tierColor: { type: String, enum: ["blue", "emerald", "purple", "amber"], default: "blue" },
    makkahDistanceText: { type: LocalizedTextSchema, default: () => ({}) },
    madinahDistanceText: { type: LocalizedTextSchema, default: () => ({}) },
    flightsUpText: { type: LocalizedTextSchema, default: () => ({}) },
    flightsDownText: { type: LocalizedTextSchema, default: () => ({}) },
    specialServicesSummary: { type: LocalizedTextSchema, default: () => ({}) },
    highlights: { type: LocalizedListSchema, default: () => ({}) },
    itinerarySummary: { type: LocalizedTextSchema, default: () => ({}) },
    currency: { type: String, default: "BDT" },
    availableCapacity: { type: Number, default: 40 },
    terms: { type: LocalizedTextSchema, default: () => ({}) },
    coverImage: { type: String, default: "" },
    galleryImages: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface ICustomPackageRequest extends Document {
  referenceNumber: string;
  packageType: "hajj" | "umrah";
  fullName: string;
  phone: string;
  email: string;
  groupType: "individual" | "family" | "vip";
  travelMonth: string;
  preferredDate: string;
  durationDays: number;
  adults: number;
  children: number;
  makkahDistanceMeters: number;
  madinahDistanceMeters: number;
  hotelRating: string;
  roomSharing: string;
  foodPreference: string;
  flightPreference: string;
  additionalServices: string[];
  additionalRequirements: string;
  status: InquiryStatus;
  adminNotes: string;
  sourcePage: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CustomPackageRequestSchema = new Schema<ICustomPackageRequest>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    packageType: { type: String, enum: ["hajj", "umrah"], required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    groupType: { type: String, enum: ["individual", "family", "vip"], default: "family" },
    travelMonth: { type: String, default: "" },
    preferredDate: { type: String, default: "" },
    durationDays: { type: Number, default: 14 },
    adults: { type: Number, default: 2 },
    children: { type: Number, default: 0 },
    makkahDistanceMeters: { type: Number, default: 700 },
    madinahDistanceMeters: { type: Number, default: 700 },
    hotelRating: { type: String, default: "4-Star" },
    roomSharing: { type: String, default: "Quad" },
    foodPreference: { type: String, default: "Bengali Full Board" },
    flightPreference: { type: String, default: "Direct Flight" },
    additionalServices: { type: [String], default: [] },
    additionalRequirements: { type: String, default: "" },
    status: { type: String, enum: INQUIRY_STATUSES, default: "New", index: true },
    adminNotes: { type: String, default: "" },
    sourcePage: { type: String, default: "" },
  },
  { timestamps: true }
);

export const HajjPackage: Model<IHajjPackage> =
  mongoose.models.HajjPackage || mongoose.model<IHajjPackage>("HajjPackage", HajjPackageSchema);
export const HajjRegistration: Model<IHajjRegistration> =
  mongoose.models.HajjRegistration || mongoose.model<IHajjRegistration>("HajjRegistration", HajjRegistrationSchema);
export const HajjQuota: Model<IHajjQuota> =
  mongoose.models.HajjQuota || mongoose.model<IHajjQuota>("HajjQuota", HajjQuotaSchema);
export const UmrahPackage: Model<IUmrahPackage> =
  mongoose.models.UmrahPackage || mongoose.model<IUmrahPackage>("UmrahPackage", UmrahPackageSchema);
export const CustomPackageRequest: Model<ICustomPackageRequest> =
  mongoose.models.CustomPackageRequest ||
  mongoose.model<ICustomPackageRequest>("CustomPackageRequest", CustomPackageRequestSchema);
