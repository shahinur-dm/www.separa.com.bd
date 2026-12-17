import mongoose, { Schema, type Model, type Document } from "mongoose";
import { LocalizedTextSchema, INQUIRY_STATUSES, type InquiryStatus } from "./shared";

export interface IBookingRequest extends Document {
  referenceNumber: string;
  bookingType: "hajj" | "umrah" | "tour" | "air-ticket" | "medical";
  itemId?: string;
  itemSlug?: string;
  itemTitle: string;
  customerName: string;
  phone: string;
  email: string;
  travelersCount: number;
  preferredDate: string;
  notes: string;
  status: InquiryStatus;
  adminNotes: string;
  sourcePage: string;
  locale: "en" | "bn";
}

const BookingRequestSchema = new Schema<IBookingRequest>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    bookingType: {
      type: String,
      enum: ["hajj", "umrah", "tour", "air-ticket", "medical"],
      required: true,
      index: true,
    },
    itemId: { type: String, default: "" },
    itemSlug: { type: String, default: "" },
    itemTitle: { type: String, required: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    travelersCount: { type: Number, default: 1, min: 1 },
    preferredDate: { type: String, default: "" },
    notes: { type: String, default: "" },
    status: { type: String, enum: INQUIRY_STATUSES, default: "New", index: true },
    adminNotes: { type: String, default: "" },
    sourcePage: { type: String, default: "" },
    locale: { type: String, enum: ["en", "bn"], default: "en" },
  },
  { timestamps: true }
);

export interface IInquiry extends Document {
  referenceNumber: string;
  subject: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  serviceInterest: string;
  status: InquiryStatus;
  adminNotes: string;
  sourcePage: string;
  locale: "en" | "bn";
}

const InquirySchema = new Schema<IInquiry>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    subject: { type: String, default: "General Inquiry", trim: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    message: { type: String, required: true },
    serviceInterest: { type: String, default: "General" },
    status: { type: String, enum: INQUIRY_STATUSES, default: "New", index: true },
    adminNotes: { type: String, default: "" },
    sourcePage: { type: String, default: "/contact" },
    locale: { type: String, enum: ["en", "bn"], default: "en" },
  },
  { timestamps: true }
);

export interface ITeamMember extends Document {
  roleKey: string;
  name: { en: string; bn: string };
  designation: { en: string; bn: string };
  photoUrl: string;
  bio: { en: string; bn: string };
  contactInfo: string;
  displayOrder: number;
  isActive: boolean;
  isPublished: boolean;
  needsClientConfirmation?: boolean;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    roleKey: { type: String, required: true, index: true },
    name: { type: LocalizedTextSchema, required: true },
    designation: { type: LocalizedTextSchema, required: true },
    photoUrl: { type: String, default: "" },
    bio: { type: LocalizedTextSchema, default: () => ({}) },
    contactInfo: { type: String, default: "" },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    needsClientConfirmation: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IGalleryAlbum extends Document {
  title: { en: string; bn: string };
  slug: string;
  category: "hajj" | "umrah" | "overseas" | "tours" | "company" | "events";
  description: { en: string; bn: string };
  coverImage: string;
  displayOrder: number;
  isPublished: boolean;
}

const GalleryAlbumSchema = new Schema<IGalleryAlbum>(
  {
    title: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ["hajj", "umrah", "overseas", "tours", "company", "events"],
      default: "company",
      index: true,
    },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    coverImage: { type: String, default: "" },
    displayOrder: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export interface IMediaAsset extends Document {
  filename: string;
  originalName: string;
  url: string;
  webpUrl: string;
  avifUrl: string;
  thumbnailUrl: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  albumId?: mongoose.Types.ObjectId | null;
  caption: { en: string; bn: string };
  altText: { en: string; bn: string };
  displayOrder: number;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true },
    webpUrl: { type: String, default: "" },
    avifUrl: { type: String, default: "" },
    thumbnailUrl: { type: String, default: "" },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    albumId: { type: Schema.Types.ObjectId, ref: "GalleryAlbum", default: null, index: true },
    caption: { type: LocalizedTextSchema, default: () => ({}) },
    altText: { type: LocalizedTextSchema, default: () => ({}) },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export interface IVideo extends Document {
  title: { en: string; bn: string };
  platform: "youtube" | "facebook";
  videoUrl: string;
  embedId: string;
  thumbnailUrl: string;
  category: "pilgrim-sendoff" | "worker-deployment" | "company-activity" | "testimonial" | "office-route";
  description: { en: string; bn: string };
  isFeatured: boolean;
  displayOrder: number;
  isPublished: boolean;
}

const VideoSchema = new Schema<IVideo>(
  {
    title: { type: LocalizedTextSchema, required: true },
    platform: { type: String, enum: ["youtube", "facebook"], default: "youtube" },
    videoUrl: { type: String, required: true },
    embedId: { type: String, default: "" },
    thumbnailUrl: { type: String, default: "" },
    category: {
      type: String,
      enum: ["pilgrim-sendoff", "worker-deployment", "company-activity", "testimonial", "office-route"],
      default: "company-activity",
      index: true,
    },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    isFeatured: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export interface IReview extends Document {
  authorName: string;
  authorLocation: string;
  category: "hajj" | "umrah" | "overseas" | "tour" | "medical" | "general";
  rating: number;
  quote: { en: string; bn: string };
  videoUrl: string;
  avatarUrl: string;
  year: string;
  isPublished: boolean;
  displayOrder: number;
  isDemo: boolean;
}

const ReviewSchema = new Schema<IReview>(
  {
    authorName: { type: String, required: true, trim: true },
    authorLocation: { type: String, default: "" },
    category: {
      type: String,
      enum: ["hajj", "umrah", "overseas", "tour", "medical", "general"],
      default: "general",
      index: true,
    },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    quote: { type: LocalizedTextSchema, required: true },
    videoUrl: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    year: { type: String, default: "" },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface ISuccessStory extends Document {
  title: { en: string; bn: string };
  slug: string;
  country: string;
  workerName: string;
  role: { en: string; bn: string };
  summary: { en: string; bn: string };
  story: { en: string; bn: string };
  images: string[];
  videoUrl: string;
  deploymentDate?: Date | null;
  isPublished: boolean;
  displayOrder: number;
  isDemo: boolean;
}

const SuccessStorySchema = new Schema<ISuccessStory>(
  {
    title: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    country: { type: String, required: true, index: true },
    workerName: { type: String, default: "" },
    role: { type: LocalizedTextSchema, default: () => ({}) },
    summary: { type: LocalizedTextSchema, default: () => ({}) },
    story: { type: LocalizedTextSchema, default: () => ({}) },
    images: { type: [String], default: [] },
    videoUrl: { type: String, default: "" },
    deploymentDate: { type: Date, default: null },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IAccreditation extends Document {
  name: { en: string; bn: string };
  shortCode: string;
  licenseNumber: string;
  issuingAuthority: { en: string; bn: string };
  logoUrl: string;
  verificationUrl: string;
  description: { en: string; bn: string };
  displayOrder: number;
  isPublished: boolean;
}

const AccreditationSchema = new Schema<IAccreditation>(
  {
    name: { type: LocalizedTextSchema, required: true },
    shortCode: { type: String, required: true, uppercase: true, trim: true },
    licenseNumber: { type: String, default: "" },
    issuingAuthority: { type: LocalizedTextSchema, default: () => ({}) },
    logoUrl: { type: String, default: "" },
    verificationUrl: { type: String, default: "" },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    displayOrder: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export interface IPrivateDocument extends Document {
  storageKey: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  iv: string;
  authTag: string;
  documentType: "nid" | "passport" | "cv" | "other";
  ownerRefType: "HajjRegistration" | "JobApplication";
  ownerRefId?: mongoose.Types.ObjectId | null;
  consentGiven: boolean;
  consentAt: Date;
  retentionUntil: Date;
  accessCount: number;
  lastAccessedAt?: Date | null;
  isDeleted: boolean;
}

const PrivateDocumentSchema = new Schema<IPrivateDocument>(
  {
    storageKey: { type: String, required: true, unique: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    documentType: { type: String, enum: ["nid", "passport", "cv", "other"], required: true },
    ownerRefType: { type: String, enum: ["HajjRegistration", "JobApplication"], required: true },
    ownerRefId: { type: Schema.Types.ObjectId, default: null, index: true },
    consentGiven: { type: Boolean, required: true },
    consentAt: { type: Date, required: true },
    retentionUntil: { type: Date, required: true, index: true },
    accessCount: { type: Number, default: 0 },
    lastAccessedAt: { type: Date, default: null },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const BookingRequest: Model<IBookingRequest> =
  mongoose.models.BookingRequest || mongoose.model<IBookingRequest>("BookingRequest", BookingRequestSchema);
export const Inquiry: Model<IInquiry> =
  mongoose.models.Inquiry || mongoose.model<IInquiry>("Inquiry", InquirySchema);
export const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember || mongoose.model<ITeamMember>("TeamMember", TeamMemberSchema);
export const GalleryAlbum: Model<IGalleryAlbum> =
  mongoose.models.GalleryAlbum || mongoose.model<IGalleryAlbum>("GalleryAlbum", GalleryAlbumSchema);
export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset || mongoose.model<IMediaAsset>("MediaAsset", MediaAssetSchema);
export const Video: Model<IVideo> =
  mongoose.models.Video || mongoose.model<IVideo>("Video", VideoSchema);
export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);
export const SuccessStory: Model<ISuccessStory> =
  mongoose.models.SuccessStory || mongoose.model<ISuccessStory>("SuccessStory", SuccessStorySchema);
export const Accreditation: Model<IAccreditation> =
  mongoose.models.Accreditation || mongoose.model<IAccreditation>("Accreditation", AccreditationSchema);
export const PrivateDocument: Model<IPrivateDocument> =
  mongoose.models.PrivateDocument || mongoose.model<IPrivateDocument>("PrivateDocument", PrivateDocumentSchema);
