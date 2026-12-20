export const FINANCIAL_SERVICE_CATEGORIES = [
  "Visa Processing",
  "Ticket",
  "Hajj",
  "Umrah",
  "Medical",
  "Visit Visa",
  "Others",
] as const;

export type FinancialServiceCategory = (typeof FINANCIAL_SERVICE_CATEGORIES)[number];

export const PARTY_TYPES = ["Direct Passenger", "Agent", "Corporate Client"] as const;
export type PartyType = (typeof PARTY_TYPES)[number];

export const PAYMENT_METHODS = ["Cash", "Bank", "Bkash", "Nagad", "Rocket", "Other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const INVOICE_STATUSES = ["Unpaid", "Partially Paid", "Paid", "Overdue", "Cancelled"] as const;
export type InvoicePaymentStatus = (typeof INVOICE_STATUSES)[number];

export const UMRAH_GROUP_STATUSES = ["Active", "Inactive", "Sold Out", "Completed", "Archived"] as const;
export type UmrahGroupStatus = (typeof UMRAH_GROUP_STATUSES)[number];

export const MEMBER_VISA_STATUSES = [
  "Pending",
  "Biometric Done",
  "In Process",
  "Issued",
  "Stamped",
  "Cancelled",
] as const;
export type MemberVisaStatus = (typeof MEMBER_VISA_STATUSES)[number];

export const MEMBER_SEAT_STATUSES = ["Confirmed", "Waitlist", "Cancelled"] as const;
export type MemberSeatStatus = (typeof MEMBER_SEAT_STATUSES)[number];

export const HAJJ_LIFECYCLE_STATUSES = [
  "Pre-Registered",
  "Registered",
  "Processing",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;
export type HajjLifecycleStatus = (typeof HAJJ_LIFECYCLE_STATUSES)[number];
