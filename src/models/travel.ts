import mongoose, { Schema, type Model, type Document } from "mongoose";
import { LocalizedTextSchema, LocalizedListSchema } from "./shared";

export interface IAirline extends Document {
  name: { en: string; bn: string };
  code: string;
  logoUrl: string;
  country: string;
  isActive: boolean;
  displayOrder: number;
}

const AirlineSchema = new Schema<IAirline>(
  {
    name: { type: LocalizedTextSchema, required: true },
    code: { type: String, required: true, uppercase: true, unique: true, trim: true },
    logoUrl: { type: String, default: "" },
    country: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export interface IAirTicket extends Document {
  category: "expat" | "umrah";
  airlineCode: string;
  airlineName: { en: string; bn: string };
  airlineLogo: string;
  origin: string;
  destination: string;
  route: string;
  tripType: "one-way" | "return";
  departureDate?: Date | null;
  departureTime: string;
  returnDate?: Date | null;
  returnTime: string;
  availableDatesLabel: { en: string; bn: string };
  groupCapacity: number;
  availableSeats: number;
  specialFare: number;
  currency: string;
  bookingStatus: "available" | "limited" | "sold-out";
  bookingDeadline?: Date | null;
  notes: { en: string; bn: string };
  isPublished: boolean;
  displayOrder: number;
  isDemo: boolean;
}

const AirTicketSchema = new Schema<IAirTicket>(
  {
    category: { type: String, enum: ["expat", "umrah"], required: true, index: true },
    airlineCode: { type: String, required: true, uppercase: true, index: true },
    airlineName: { type: LocalizedTextSchema, required: true },
    airlineLogo: { type: String, default: "" },
    origin: { type: String, required: true, uppercase: true, trim: true },
    destination: { type: String, required: true, uppercase: true, trim: true },
    route: { type: String, required: true, index: true },
    tripType: { type: String, enum: ["one-way", "return"], default: "one-way" },
    departureDate: { type: Date, default: null },
    departureTime: { type: String, default: "" },
    returnDate: { type: Date, default: null },
    returnTime: { type: String, default: "" },
    availableDatesLabel: { type: LocalizedTextSchema, default: () => ({}) },
    groupCapacity: { type: Number, default: 40 },
    availableSeats: { type: Number, default: 30 },
    specialFare: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "BDT" },
    bookingStatus: {
      type: String,
      enum: ["available", "limited", "sold-out"],
      default: "available",
      index: true,
    },
    bookingDeadline: { type: Date, default: null },
    notes: { type: LocalizedTextSchema, default: () => ({}) },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface ITourPackage extends Document {
  title: { en: string; bn: string };
  slug: string;
  category: "domestic" | "international";
  destination: { en: string; bn: string };
  route: string;
  duration: { en: string; bn: string };
  travelDates: { en: string; bn: string };
  transportationType: "air" | "ac-bus" | "air-and-bus";
  hotelDetails: { en: string; bn: string };
  hotelRating: number;
  mealPlan: { en: string; bn: string };
  sightseeing: { en: string; bn: string };
  localTransport: { en: string; bn: string };
  returnAirfareIncluded: boolean;
  airportTransferIncluded: boolean;
  cityTourIncluded: boolean;
  itinerary: Array<{
    day: number;
    title: { en: string; bn: string };
    description: { en: string; bn: string };
  }>;
  includedServices: { en: string[]; bn: string[] };
  excludedServices: { en: string[]; bn: string[] };
  price: number;
  currency: string;
  bookingConditions: { en: string; bn: string };
  coverImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  isDemo: boolean;
}

const TourPackageSchema = new Schema<ITourPackage>(
  {
    title: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, enum: ["domestic", "international"], required: true, index: true },
    destination: { type: LocalizedTextSchema, required: true },
    route: { type: String, required: true },
    duration: { type: LocalizedTextSchema, required: true },
    travelDates: { type: LocalizedTextSchema, default: () => ({}) },
    transportationType: { type: String, enum: ["air", "ac-bus", "air-and-bus"], default: "air" },
    hotelDetails: { type: LocalizedTextSchema, default: () => ({}) },
    hotelRating: { type: Number, default: 3, min: 1, max: 5 },
    mealPlan: { type: LocalizedTextSchema, default: () => ({}) },
    sightseeing: { type: LocalizedTextSchema, default: () => ({}) },
    localTransport: { type: LocalizedTextSchema, default: () => ({}) },
    returnAirfareIncluded: { type: Boolean, default: false },
    airportTransferIncluded: { type: Boolean, default: true },
    cityTourIncluded: { type: Boolean, default: true },
    itinerary: {
      type: [
        {
          day: { type: Number, required: true },
          title: { type: LocalizedTextSchema, default: () => ({}) },
          description: { type: LocalizedTextSchema, default: () => ({}) },
        },
      ],
      default: [],
    },
    includedServices: { type: LocalizedListSchema, default: () => ({}) },
    excludedServices: { type: LocalizedListSchema, default: () => ({}) },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "BDT" },
    bookingConditions: { type: LocalizedTextSchema, default: () => ({}) },
    coverImage: { type: String, default: "" },
    galleryImages: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IMedicalService extends Document {
  title: { en: string; bn: string };
  slug: string;
  serviceType: "gamca-support" | "test-support" | "slip-support" | "fit-card-support" | "appointment" | "verification";
  description: { en: string; bn: string };
  requiredDocuments: { en: string[]; bn: string[] };
  steps: { en: string[]; bn: string[] };
  officialPortalUrl: string;
  isPublished: boolean;
  displayOrder: number;
}

const MedicalServiceSchema = new Schema<IMedicalService>(
  {
    title: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    serviceType: {
      type: String,
      enum: ["gamca-support", "test-support", "slip-support", "fit-card-support", "appointment", "verification"],
      required: true,
    },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    requiredDocuments: { type: LocalizedListSchema, default: () => ({}) },
    steps: { type: LocalizedListSchema, default: () => ({}) },
    officialPortalUrl: { type: String, default: "https://wafid.com/" },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

export const Airline: Model<IAirline> =
  mongoose.models.Airline || mongoose.model<IAirline>("Airline", AirlineSchema);
export const AirTicket: Model<IAirTicket> =
  mongoose.models.AirTicket || mongoose.model<IAirTicket>("AirTicket", AirTicketSchema);
export const TourPackage: Model<ITourPackage> =
  mongoose.models.TourPackage || mongoose.model<ITourPackage>("TourPackage", TourPackageSchema);
export const MedicalService: Model<IMedicalService> =
  mongoose.models.MedicalService || mongoose.model<IMedicalService>("MedicalService", MedicalServiceSchema);
