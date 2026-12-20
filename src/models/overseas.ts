import mongoose, { Schema, type Model, type Document } from "mongoose";
import { LocalizedTextSchema, LocalizedListSchema, INQUIRY_STATUSES, type InquiryStatus } from "./shared";

export interface ICountry extends Document {
  name: { en: string; bn: string };
  slug: string;
  code: string;
  flagEmoji: string;
  flagImage: string;
  isJobTabVisible: boolean;
  isVerificationVisible: boolean;
  displayOrder: number;
  isPublished: boolean;
}

const CountrySchema = new Schema<ICountry>(
  {
    name: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    flagEmoji: { type: String, default: "🏳️" },
    flagImage: { type: String, default: "" },
    isJobTabVisible: { type: Boolean, default: true, index: true },
    isVerificationVisible: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export interface IVisaInformation extends Document {
  countrySlug: string;
  title: { en: string; bn: string };
  visaType: { en: string; bn: string };
  processingTime: { en: string; bn: string };
  validity: { en: string; bn: string };
  requiredDocuments: { en: string[]; bn: string[] };
  processSteps: { en: string[]; bn: string[] };
  feesNote: { en: string; bn: string };
  description: { en: string; bn: string };
  displayOrder: number;
  isPublished: boolean;
}

const VisaInformationSchema = new Schema<IVisaInformation>(
  {
    countrySlug: { type: String, required: true, index: true },
    title: { type: LocalizedTextSchema, required: true },
    visaType: { type: LocalizedTextSchema, default: () => ({}) },
    processingTime: { type: LocalizedTextSchema, default: () => ({}) },
    validity: { type: LocalizedTextSchema, default: () => ({}) },
    requiredDocuments: { type: LocalizedListSchema, default: () => ({}) },
    processSteps: { type: LocalizedListSchema, default: () => ({}) },
    feesNote: { type: LocalizedTextSchema, default: () => ({}) },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export interface IOverseasJob extends Document {
  title: { en: string; bn: string };
  slug: string;
  countrySlug: string;
  countryName: { en: string; bn: string };
  flagEmoji: string;
  employerName: { en: string; bn: string };
  employerApproved: boolean;
  dutyDetails: { en: string; bn: string };
  workingHours: { en: string; bn: string };
  monthlySalary: number;
  salaryCurrency: string;
  salaryDisplay: { en: string; bn: string };
  processingCost: number;
  processingCostCurrency: string;
  processingCostDisplay: { en: string; bn: string };
  contractDuration: { en: string; bn: string };
  description: { en: string; bn: string };
  requirements: { en: string[]; bn: string[] };
  applicationDeadline?: Date | null;
  availablePositions: number;
  inquiryMode: "apply" | "contact-office";
  isActive: boolean;
  isPublished: boolean;
  displayOrder: number;
  isDemo: boolean;
}

const OverseasJobSchema = new Schema<IOverseasJob>(
  {
    title: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    countrySlug: { type: String, required: true, index: true },
    countryName: { type: LocalizedTextSchema, required: true },
    flagEmoji: { type: String, default: "🌍" },
    employerName: { type: LocalizedTextSchema, default: () => ({}) },
    employerApproved: { type: Boolean, default: false },
    dutyDetails: { type: LocalizedTextSchema, default: () => ({}) },
    workingHours: { type: LocalizedTextSchema, default: () => ({}) },
    monthlySalary: { type: Number, default: 0 },
    salaryCurrency: { type: String, default: "KWD" },
    salaryDisplay: { type: LocalizedTextSchema, default: () => ({}) },
    processingCost: { type: Number, default: 0 },
    processingCostCurrency: { type: String, default: "BDT" },
    processingCostDisplay: { type: LocalizedTextSchema, default: () => ({}) },
    contractDuration: { type: LocalizedTextSchema, default: () => ({}) },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    requirements: { type: LocalizedListSchema, default: () => ({}) },
    applicationDeadline: { type: Date, default: null },
    availablePositions: { type: Number, default: 10 },
    inquiryMode: { type: String, enum: ["apply", "contact-office"], default: "apply" },
    isActive: { type: Boolean, default: true, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IJobApplication extends Document {
  referenceNumber: string;
  jobId?: mongoose.Types.ObjectId | null;
  jobTitle: string;
  countrySlug: string;
  applicantName: string;
  mobile: string;
  email: string;
  experienceSummary: string;
  privateCvDocId?: mongoose.Types.ObjectId | null;
  consentGiven: boolean;
  message: string;
  status: InquiryStatus;
  adminNotes: string;
  sourcePage: string;
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    jobId: { type: Schema.Types.ObjectId, ref: "OverseasJob", default: null, index: true },
    jobTitle: { type: String, required: true },
    countrySlug: { type: String, required: true, index: true },
    applicantName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    experienceSummary: { type: String, default: "" },
    privateCvDocId: { type: Schema.Types.ObjectId, ref: "PrivateDocument", default: null },
    consentGiven: { type: Boolean, default: true },
    message: { type: String, default: "" },
    status: { type: String, enum: INQUIRY_STATUSES, default: "New", index: true },
    adminNotes: { type: String, default: "" },
    sourcePage: { type: String, default: "/visa" },
  },
  { timestamps: true }
);

export interface IVerificationLink extends Document {
  category: "visa" | "document";
  serviceType?: string;
  countrySlug: string;
  countryName: { en: string; bn: string };
  flagEmoji: string;
  visaCategory?: { en: string; bn: string };
  serviceName: { en: string; bn: string };
  portalUrl: string;
  sourceReference?: string;
  requiredInfo: { en: string; bn: string };
  passportRequirements?: { en: string; bn: string };
  requiredDocuments?: { en: string[]; bn: string[] };
  instructions: { en: string; bn: string };
  instructionSteps?: { en: string[]; bn: string[] };
  description: { en: string; bn: string };
  lastVerifiedDate?: Date | null;
  isActive: boolean;
  displayOrder: number;
}

const VerificationLinkSchema = new Schema<IVerificationLink>(
  {
    category: { type: String, enum: ["visa", "document"], required: true, index: true },
    serviceType: { type: String, default: "visa-check", index: true },
    countrySlug: { type: String, default: "global", index: true },
    countryName: { type: LocalizedTextSchema, default: () => ({}) },
    flagEmoji: { type: String, default: "🌐" },
    visaCategory: { type: LocalizedTextSchema, default: () => ({}) },
    serviceName: { type: LocalizedTextSchema, required: true },
    portalUrl: { type: String, required: true },
    sourceReference: { type: String, default: "" },
    requiredInfo: { type: LocalizedTextSchema, default: () => ({}) },
    passportRequirements: { type: LocalizedTextSchema, default: () => ({}) },
    requiredDocuments: { type: LocalizedListSchema, default: () => ({}) },
    instructions: { type: LocalizedTextSchema, default: () => ({}) },
    instructionSteps: { type: LocalizedListSchema, default: () => ({}) },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    lastVerifiedDate: { type: Date, default: () => new Date() },
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export interface IHelpDesk extends Document {
  category: "outbound" | "documents" | "airport" | "faq";
  question: { en: string; bn: string };
  answer: { en: string; bn: string };
  checklistItems: { en: string[]; bn: string[] };
  displayOrder: number;
  isPublished: boolean;
}

const HelpDeskSchema = new Schema<IHelpDesk>(
  {
    category: {
      type: String,
      enum: ["outbound", "documents", "airport", "faq"],
      default: "faq",
      index: true,
    },
    question: { type: LocalizedTextSchema, required: true },
    answer: { type: LocalizedTextSchema, required: true },
    checklistItems: { type: LocalizedListSchema, default: () => ({}) },
    displayOrder: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export interface ICorporateClient extends Document {
  companyName: string;
  logoUrl: string;
  country: { en: string; bn: string };
  industry: { en: string; bn: string };
  profile: { en: string; bn: string };
  deploymentSummary: { en: string; bn: string };
  images: string[];
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  isDemo: boolean;
}

const CorporateClientSchema = new Schema<ICorporateClient>(
  {
    companyName: { type: String, required: true, trim: true },
    logoUrl: { type: String, default: "" },
    country: { type: LocalizedTextSchema, default: () => ({}) },
    industry: { type: LocalizedTextSchema, default: () => ({}) },
    profile: { type: LocalizedTextSchema, default: () => ({}) },
    deploymentSummary: { type: LocalizedTextSchema, default: () => ({}) },
    images: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IEmployerDemand extends Document {
  referenceNumber: string;
  companyName: string;
  country: string;
  companyAddress: string;
  contactPerson: string;
  designation: string;
  email: string;
  phoneOrWhatsapp: string;
  jobCategory: string;
  workerPreset: "10" | "20" | "50+" | "custom";
  requiredWorkers: number;
  salaryDetails: string;
  contractDuration: string;
  additionalRequirements: string;
  status: InquiryStatus;
  adminNotes: string;
  sourcePage: string;
}

const EmployerDemandSchema = new Schema<IEmployerDemand>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    companyAddress: { type: String, default: "" },
    contactPerson: { type: String, required: true, trim: true },
    designation: { type: String, default: "" },
    email: { type: String, required: true, trim: true },
    phoneOrWhatsapp: { type: String, required: true, trim: true },
    jobCategory: { type: String, required: true, trim: true },
    workerPreset: { type: String, enum: ["10", "20", "50+", "custom"], default: "10" },
    requiredWorkers: { type: Number, required: true, min: 1 },
    salaryDetails: { type: String, default: "" },
    contractDuration: { type: String, default: "" },
    additionalRequirements: { type: String, default: "" },
    status: { type: String, enum: INQUIRY_STATUSES, default: "New", index: true },
    adminNotes: { type: String, default: "" },
    sourcePage: { type: String, default: "/visa/corporate-clients" },
  },
  { timestamps: true }
);

export const Country: Model<ICountry> =
  mongoose.models.Country || mongoose.model<ICountry>("Country", CountrySchema);
export const VisaInformation: Model<IVisaInformation> =
  mongoose.models.VisaInformation || mongoose.model<IVisaInformation>("VisaInformation", VisaInformationSchema);
export const OverseasJob: Model<IOverseasJob> =
  mongoose.models.OverseasJob || mongoose.model<IOverseasJob>("OverseasJob", OverseasJobSchema);
export const JobApplication: Model<IJobApplication> =
  mongoose.models.JobApplication || mongoose.model<IJobApplication>("JobApplication", JobApplicationSchema);
export const VerificationLink: Model<IVerificationLink> =
  mongoose.models.VerificationLink || mongoose.model<IVerificationLink>("VerificationLink", VerificationLinkSchema);
export const HelpDesk: Model<IHelpDesk> =
  mongoose.models.HelpDesk || mongoose.model<IHelpDesk>("HelpDesk", HelpDeskSchema);
export const CorporateClient: Model<ICorporateClient> =
  mongoose.models.CorporateClient || mongoose.model<ICorporateClient>("CorporateClient", CorporateClientSchema);
export const EmployerDemand: Model<IEmployerDemand> =
  mongoose.models.EmployerDemand || mongoose.model<IEmployerDemand>("EmployerDemand", EmployerDemandSchema);
