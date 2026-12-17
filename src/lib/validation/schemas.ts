import { z } from "zod";
import { INQUIRY_STATUSES } from "@/models/shared";

const phoneRegex = /^[+]?[\d\s()-]{7,22}$/;

export const bookingRequestSchema = z.object({
  bookingType: z.enum(["hajj", "umrah", "tour", "air-ticket", "medical"]),
  itemId: z.string().max(100).optional().default(""),
  itemSlug: z.string().max(150).optional().default(""),
  itemTitle: z.string().min(2).max(200),
  customerName: z.string().min(2).max(120),
  phone: z.string().regex(phoneRegex, "Valid phone number is required"),
  email: z.string().email("Valid email is required").or(z.literal("")).optional().default(""),
  travelersCount: z.coerce.number().int().min(1).max(200).default(1),
  preferredDate: z.string().max(60).optional().default(""),
  notes: z.string().max(2000).optional().default(""),
  sourcePage: z.string().max(200).optional().default(""),
  locale: z.enum(["en", "bn"]).optional().default("en"),
});

export const customPackageSchema = z.object({
  packageType: z.enum(["hajj", "umrah"]),
  fullName: z.string().min(2).max(120),
  phone: z.string().regex(phoneRegex, "Valid phone number is required"),
  email: z.string().email().or(z.literal("")).optional().default(""),
  groupType: z.enum(["individual", "family", "vip"]).default("family"),
  travelMonth: z.string().max(80).optional().default(""),
  preferredDate: z.string().max(80).optional().default(""),
  durationDays: z.coerce.number().int().min(3).max(90).default(14),
  adults: z.coerce.number().int().min(1).max(200).default(2),
  children: z.coerce.number().int().min(0).max(100).default(0),
  makkahDistanceMeters: z.coerce.number().int().min(0).max(2500).default(700),
  madinahDistanceMeters: z.coerce.number().int().min(0).max(2500).default(700),
  hotelRating: z.string().max(40).default("4-Star"),
  roomSharing: z.string().max(40).default("Quad"),
  foodPreference: z.string().max(120).optional().default("Bengali Full Board"),
  flightPreference: z.string().max(120).optional().default("Direct Flight"),
  additionalServices: z.array(z.string().max(80)).optional().default([]),
  additionalRequirements: z.string().max(2000).optional().default(""),
  sourcePage: z.string().max(200).optional().default(""),
});

export const hajjRegistrationSchema = z.object({
  stepStage: z.enum(["pre-registration", "final-registration", "post-registration"]),
  fullName: z.string().min(2).max(120),
  phone: z.string().regex(phoneRegex, "Valid phone number is required"),
  email: z.string().email().or(z.literal("")).optional().default(""),
  nidNumber: z.string().max(30).optional().default(""),
  passportNumber: z.string().max(30).optional().default(""),
  district: z.string().max(100).optional().default(""),
  packageSlug: z.string().max(120).optional().default(""),
  notes: z.string().max(2000).optional().default(""),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: "Explicit privacy consent is required before submitting NID/Passport documents." }),
  }),
  sourcePage: z.string().max(200).optional().default("/hajj/register"),
});

export const jobApplicationSchema = z.object({
  jobId: z.string().max(80).optional().default(""),
  jobTitle: z.string().min(2).max(160),
  countrySlug: z.string().min(2).max(80),
  applicantName: z.string().min(2).max(120),
  mobile: z.string().regex(phoneRegex, "Valid mobile number is required"),
  email: z.string().email().or(z.literal("")).optional().default(""),
  experienceSummary: z.string().max(1000).optional().default(""),
  consentGiven: z.boolean().default(true),
  message: z.string().max(2000).optional().default(""),
  sourcePage: z.string().max(200).optional().default("/visa"),
});

export const employerDemandSchema = z.object({
  companyName: z.string().min(2).max(160),
  country: z.string().min(2).max(80),
  companyAddress: z.string().max(300).optional().default(""),
  contactPerson: z.string().min(2).max(120),
  designation: z.string().max(100).optional().default(""),
  email: z.string().email("Valid corporate email is required"),
  phoneOrWhatsapp: z.string().regex(phoneRegex, "Valid phone or WhatsApp number is required"),
  jobCategory: z.string().min(2).max(120),
  workerPreset: z.enum(["10", "20", "50+", "custom"]),
  requiredWorkers: z.coerce.number().int().min(1).max(10000),
  salaryDetails: z.string().max(300).optional().default(""),
  contractDuration: z.string().max(120).optional().default(""),
  additionalRequirements: z.string().max(2000).optional().default(""),
  sourcePage: z.string().max(200).optional().default("/visa/corporate-clients"),
});

export const contactInquirySchema = z.object({
  subject: z.string().min(2).max(160).optional().default("General Inquiry"),
  name: z.string().min(2).max(120),
  phone: z.string().regex(phoneRegex, "Valid phone number is required"),
  email: z.string().email().or(z.literal("")).optional().default(""),
  message: z.string().min(5).max(3000),
  serviceInterest: z.string().max(100).optional().default("General"),
  sourcePage: z.string().max(200).optional().default("/contact"),
  locale: z.enum(["en", "bn"]).optional().default("en"),
});

export const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6).max(128),
});

export const statusUpdateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
  adminNotes: z.string().max(2000).optional(),
});

export const localizedTextSchema = z.object({
  en: z.string().default(""),
  bn: z.string().default(""),
});
