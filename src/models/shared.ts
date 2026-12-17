import { Schema } from "mongoose";

export const LocalizedTextSchema = new Schema(
  {
    en: { type: String, default: "", trim: true },
    bn: { type: String, default: "", trim: true },
  },
  { _id: false }
);

export const LocalizedListSchema = new Schema(
  {
    en: { type: [String], default: [] },
    bn: { type: [String], default: [] },
  },
  { _id: false }
);

export const INQUIRY_STATUSES = [
  "New",
  "Contacted",
  "Processing",
  "Confirmed",
  "Completed",
  "Cancelled",
  "Rejected",
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
