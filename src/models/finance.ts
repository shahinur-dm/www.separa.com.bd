import mongoose, { Schema, type Model, type Document } from "mongoose";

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

// 1. Agent / Sub-Agent Registry
export interface IAgent extends Document {
  agentCode: string;
  name: string;
  companyName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  creditBalancePaisa: number;
  commissionNotes: string;
  isActive: boolean;
  notes: string;
  createdByEmail: string;
}

const AgentSchema = new Schema<IAgent>(
  {
    agentCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true, index: true },
    companyName: { type: String, default: "", trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, default: "", trim: true },
    address: { type: String, default: "" },
    district: { type: String, default: "" },
    creditBalancePaisa: { type: Number, default: 0, min: 0 },
    commissionNotes: { type: String, default: "" },
    isActive: { type: Boolean, default: true, index: true },
    notes: { type: String, default: "" },
    createdByEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

// 2. Shared Customer / Passenger Profile
export interface ICustomerPassenger extends Document {
  passengerCode: string;
  fullName: string;
  phone: string;
  email: string;
  passportNumber: string;
  passportMasked: string;
  passportExpiryDate?: Date | null;
  nidNumber: string;
  nidLast4: string;
  photoUrl: string;
  district: string;
  associatedAgentId?: mongoose.Types.ObjectId | null;
  creditBalancePaisa: number;
  isActive: boolean;
}

const CustomerPassengerSchema = new Schema<ICustomerPassenger>(
  {
    passengerCode: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, default: "", trim: true },
    passportNumber: { type: String, default: "", trim: true, uppercase: true },
    passportMasked: { type: String, default: "" },
    passportExpiryDate: { type: Date, default: null },
    nidNumber: { type: String, default: "", trim: true },
    nidLast4: { type: String, default: "" },
    photoUrl: { type: String, default: "" },
    district: { type: String, default: "" },
    associatedAgentId: { type: Schema.Types.ObjectId, ref: "Agent", default: null, index: true },
    creditBalancePaisa: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

CustomerPassengerSchema.index(
  { passportNumber: 1 },
  { unique: true, partialFilterExpression: { passportNumber: { $type: "string", $gt: "" } } }
);

// 3. Centralized Financial Invoice (Shared by all 7 services)
export interface IFinancialInvoice extends Document {
  invoiceNumber: string;
  idempotencyKey?: string;
  serviceCategory: FinancialServiceCategory;
  responsiblePartyType: PartyType;
  responsiblePartyName: string;
  responsiblePartyCode: string;
  responsiblePartyPhone: string;
  agentId?: mongoose.Types.ObjectId | null;
  associatedAgentId?: mongoose.Types.ObjectId | null;
  associatedAgentName: string;
  passengerId?: mongoose.Types.ObjectId | null;
  linkedPassengerName: string;
  linkedPassportMasked: string;
  linkedPassportNumber: string;
  registrationReference: string;
  pnrReference: string;
  sourceModule:
    | "hajj_registration"
    | "umrah_member"
    | "visa_processing"
    | "air_ticket"
    | "medical"
    | "visit_visa"
    | "others"
    | "manual_invoice";
  sourceRecordId?: string;
  hajjRegistrationId?: mongoose.Types.ObjectId | null;
  umrahGroupId?: mongoose.Types.ObjectId | null;
  umrahGroupMemberId?: mongoose.Types.ObjectId | null;
  originalAgreedPaisa: number;
  debitAdjustmentsPaisa: number;
  creditDiscountsPaisa: number;
  netBilledPaisa: number;
  netPaidPaisa: number;
  outstandingPaisa: number;
  invoiceDate: Date;
  dueDate?: Date | null;
  flightDate?: Date | null;
  travelStatus: "scheduled" | "completed" | "cancelled";
  paymentStatus: InvoicePaymentStatus;
  lastPaymentDate?: Date | null;
  remarks: string;
  createdById?: string;
  createdByEmail: string;
}

const FinancialInvoiceSchema = new Schema<IFinancialInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true, trim: true },
    idempotencyKey: { type: String, default: undefined },
    serviceCategory: {
      type: String,
      enum: FINANCIAL_SERVICE_CATEGORIES,
      required: true,
      index: true,
    },
    responsiblePartyType: { type: String, enum: PARTY_TYPES, required: true, index: true },
    responsiblePartyName: { type: String, required: true, trim: true, index: true },
    responsiblePartyCode: { type: String, default: "", trim: true },
    responsiblePartyPhone: { type: String, default: "", trim: true, index: true },
    agentId: { type: Schema.Types.ObjectId, ref: "Agent", default: null, index: true },
    associatedAgentId: { type: Schema.Types.ObjectId, ref: "Agent", default: null, index: true },
    associatedAgentName: { type: String, default: "" },
    passengerId: { type: Schema.Types.ObjectId, ref: "CustomerPassenger", default: null, index: true },
    linkedPassengerName: { type: String, default: "" },
    linkedPassportMasked: { type: String, default: "" },
    linkedPassportNumber: { type: String, default: "", trim: true, uppercase: true },
    registrationReference: { type: String, default: "", index: true },
    pnrReference: { type: String, default: "" },
    sourceModule: {
      type: String,
      enum: [
        "hajj_registration",
        "umrah_member",
        "visa_processing",
        "air_ticket",
        "medical",
        "visit_visa",
        "others",
        "manual_invoice",
      ],
      default: "manual_invoice",
      index: true,
    },
    sourceRecordId: { type: String, default: "" },
    hajjRegistrationId: { type: Schema.Types.ObjectId, ref: "HajjRegistration", default: null, index: true },
    umrahGroupId: { type: Schema.Types.ObjectId, ref: "UmrahGroup", default: null, index: true },
    umrahGroupMemberId: { type: Schema.Types.ObjectId, ref: "UmrahGroupMember", default: null, index: true },
    originalAgreedPaisa: { type: Number, required: true, min: 0 },
    debitAdjustmentsPaisa: { type: Number, default: 0, min: 0 },
    creditDiscountsPaisa: { type: Number, default: 0, min: 0 },
    netBilledPaisa: { type: Number, required: true, min: 0 },
    netPaidPaisa: { type: Number, default: 0, min: 0 },
    outstandingPaisa: { type: Number, required: true, min: 0, index: true },
    invoiceDate: { type: Date, required: true, default: () => new Date(), index: true },
    dueDate: { type: Date, default: null, index: true },
    flightDate: { type: Date, default: null, index: true },
    travelStatus: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled",
      index: true,
    },
    paymentStatus: { type: String, enum: INVOICE_STATUSES, default: "Unpaid", index: true },
    lastPaymentDate: { type: Date, default: null },
    remarks: { type: String, default: "" },
    createdById: { type: String, default: "" },
    createdByEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

FinancialInvoiceSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
FinancialInvoiceSchema.index({ serviceCategory: 1, paymentStatus: 1, outstandingPaisa: -1 });
FinancialInvoiceSchema.index({ flightDate: 1, travelStatus: 1, outstandingPaisa: 1 });

// 4. Payment Transaction & Money Receipt
export interface IPaymentTransaction extends Document {
  paymentReference: string;
  receiptNumber: string;
  idempotencyKey?: string;
  invoiceId: mongoose.Types.ObjectId;
  serviceCategory: FinancialServiceCategory;
  responsiblePartyType: PartyType;
  responsiblePartyName: string;
  agentId?: mongoose.Types.ObjectId | null;
  passengerId?: mongoose.Types.ObjectId | null;
  hajjRegistrationId?: mongoose.Types.ObjectId | null;
  umrahGroupId?: mongoose.Types.ObjectId | null;
  umrahGroupMemberId?: mongoose.Types.ObjectId | null;
  paymentDate: Date;
  amountPaisa: number;
  paymentMethod: PaymentMethod;
  accountDestination: string;
  transactionReference: string;
  installmentMilestone: string;
  nextInstallmentDate?: Date | null;
  previousBalancePaisa: number;
  remainingBalancePaisa: number;
  isReversed: boolean;
  reversedAt?: Date | null;
  reversalReason: string;
  reversedById?: string;
  reversedByEmail: string;
  reversalReference: string;
  remarks: string;
  receivedById?: string;
  receivedByName: string;
  receivedByEmail: string;
}

const PaymentTransactionSchema = new Schema<IPaymentTransaction>(
  {
    paymentReference: { type: String, required: true, unique: true, trim: true },
    receiptNumber: { type: String, required: true, unique: true, trim: true },
    idempotencyKey: { type: String, default: undefined },
    invoiceId: { type: Schema.Types.ObjectId, ref: "FinancialInvoice", required: true, index: true },
    serviceCategory: { type: String, enum: FINANCIAL_SERVICE_CATEGORIES, required: true, index: true },
    responsiblePartyType: { type: String, enum: PARTY_TYPES, required: true },
    responsiblePartyName: { type: String, required: true },
    agentId: { type: Schema.Types.ObjectId, ref: "Agent", default: null, index: true },
    passengerId: { type: Schema.Types.ObjectId, ref: "CustomerPassenger", default: null, index: true },
    hajjRegistrationId: { type: Schema.Types.ObjectId, ref: "HajjRegistration", default: null, index: true },
    umrahGroupId: { type: Schema.Types.ObjectId, ref: "UmrahGroup", default: null, index: true },
    umrahGroupMemberId: { type: Schema.Types.ObjectId, ref: "UmrahGroupMember", default: null, index: true },
    paymentDate: { type: Date, required: true, default: () => new Date(), index: true },
    amountPaisa: { type: Number, required: true, min: 1 },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: "Cash", required: true },
    accountDestination: { type: String, default: "Main Cash Counter" },
    transactionReference: { type: String, default: "" },
    installmentMilestone: { type: String, default: "" },
    nextInstallmentDate: { type: Date, default: null },
    previousBalancePaisa: { type: Number, required: true, min: 0 },
    remainingBalancePaisa: { type: Number, required: true, min: 0 },
    isReversed: { type: Boolean, default: false, index: true },
    reversedAt: { type: Date, default: null },
    reversalReason: { type: String, default: "" },
    reversedById: { type: String, default: "" },
    reversedByEmail: { type: String, default: "" },
    reversalReference: { type: String, default: "" },
    remarks: { type: String, default: "" },
    receivedById: { type: String, default: "" },
    receivedByName: { type: String, default: "" },
    receivedByEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

PaymentTransactionSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
PaymentTransactionSchema.index({ paymentDate: -1, isReversed: 1 });

// 5. Audit-Logged Financial Adjustments & Reversals
export interface IFinancialAdjustment extends Document {
  adjustmentNumber: string;
  invoiceId: mongoose.Types.ObjectId;
  paymentId?: mongoose.Types.ObjectId | null;
  adjustmentType: "debit" | "credit_discount" | "payment_reversal";
  amountPaisa: number;
  previousValuePaisa: number;
  correctedValuePaisa: number;
  reason: string;
  actorId: string;
  actorEmail: string;
}

const FinancialAdjustmentSchema = new Schema<IFinancialAdjustment>(
  {
    adjustmentNumber: { type: String, required: true, unique: true, trim: true },
    invoiceId: { type: Schema.Types.ObjectId, ref: "FinancialInvoice", required: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: "PaymentTransaction", default: null },
    adjustmentType: {
      type: String,
      enum: ["debit", "credit_discount", "payment_reversal"],
      required: true,
    },
    amountPaisa: { type: Number, required: true, min: 1 },
    previousValuePaisa: { type: Number, required: true },
    correctedValuePaisa: { type: Number, required: true },
    reason: { type: String, required: true, trim: true },
    actorId: { type: String, default: "" },
    actorEmail: { type: String, required: true },
  },
  { timestamps: true }
);

// 6. Umrah Group & Seat Tracker
export interface IUmrahGroup extends Document {
  groupCode: string;
  groupName: string;
  packageId?: mongoose.Types.ObjectId | null;
  packageSlug: string;
  packageTitle: string;
  travelMonth: string;
  departureDate?: Date | null;
  returnDate?: Date | null;
  durationDays: number;
  airline: string;
  flightNumber: string;
  departureRoute: string;
  returnRoute: string;
  makkahHotel: string;
  madinahHotel: string;
  hotelDistance: string;
  roomSharing: string;
  pricePerPassengerPaisa: number;
  totalCapacity: number;
  confirmedSeats: number;
  status: UmrahGroupStatus;
  showAvailabilityPublicly: boolean;
  expenseRecords: Array<{
    title: string;
    category: string;
    amountPaisa: number;
    recordedAt: Date;
    notes: string;
  }>;
  recordedExpensesPaisa: number | null;
  internalNotes: string;
  createdByEmail: string;
}

const UmrahGroupSchema = new Schema<IUmrahGroup>(
  {
    groupCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    groupName: { type: String, required: true, trim: true, index: true },
    packageId: { type: Schema.Types.ObjectId, ref: "UmrahPackage", default: null, index: true },
    packageSlug: { type: String, default: "", index: true },
    packageTitle: { type: String, default: "" },
    travelMonth: { type: String, default: "", index: true },
    departureDate: { type: Date, default: null, index: true },
    returnDate: { type: Date, default: null },
    durationDays: { type: Number, default: 14, min: 1 },
    airline: { type: String, default: "" },
    flightNumber: { type: String, default: "" },
    departureRoute: { type: String, default: "DAC - JED" },
    returnRoute: { type: String, default: "MED - DAC" },
    makkahHotel: { type: String, default: "" },
    madinahHotel: { type: String, default: "" },
    hotelDistance: { type: String, default: "" },
    roomSharing: { type: String, default: "Quad" },
    pricePerPassengerPaisa: { type: Number, required: true, min: 0 },
    totalCapacity: { type: Number, required: true, min: 1 },
    confirmedSeats: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: UMRAH_GROUP_STATUSES, default: "Active", index: true },
    showAvailabilityPublicly: { type: Boolean, default: false, index: true },
    expenseRecords: {
      type: [
        {
          title: { type: String, required: true },
          category: { type: String, default: "Operational" },
          amountPaisa: { type: Number, required: true, min: 0 },
          recordedAt: { type: Date, default: () => new Date() },
          notes: { type: String, default: "" },
        },
      ],
      default: [],
    },
    recordedExpensesPaisa: { type: Number, default: null },
    internalNotes: { type: String, default: "" },
    createdByEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

// 7. Umrah Group Member Allocation
export interface IUmrahGroupMember extends Document {
  groupId: mongoose.Types.ObjectId;
  passengerId?: mongoose.Types.ObjectId | null;
  fullName: string;
  passportNumber: string;
  passportMasked: string;
  phone: string;
  email: string;
  responsiblePartyType: "Direct Passenger" | "Agent";
  agentId?: mongoose.Types.ObjectId | null;
  agentName: string;
  packageClass: string;
  roomSharing: string;
  agreedPricePaisa: number;
  paidPaisa: number;
  outstandingPaisa: number;
  invoiceId?: mongoose.Types.ObjectId | null;
  visaStatus: MemberVisaStatus;
  seatStatus: MemberSeatStatus;
  notes: string;
  createdByEmail: string;
}

const UmrahGroupMemberSchema = new Schema<IUmrahGroupMember>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: "UmrahGroup", required: true, index: true },
    passengerId: { type: Schema.Types.ObjectId, ref: "CustomerPassenger", default: null, index: true },
    fullName: { type: String, required: true, trim: true, index: true },
    passportNumber: { type: String, default: "", uppercase: true, trim: true },
    passportMasked: { type: String, default: "" },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "" },
    responsiblePartyType: {
      type: String,
      enum: ["Direct Passenger", "Agent"],
      default: "Direct Passenger",
    },
    agentId: { type: Schema.Types.ObjectId, ref: "Agent", default: null, index: true },
    agentName: { type: String, default: "Direct Walk-In" },
    packageClass: { type: String, default: "Quad Sharing" },
    roomSharing: { type: String, default: "Quad" },
    agreedPricePaisa: { type: Number, required: true, min: 0 },
    paidPaisa: { type: Number, default: 0, min: 0 },
    outstandingPaisa: { type: Number, required: true, min: 0 },
    invoiceId: { type: Schema.Types.ObjectId, ref: "FinancialInvoice", default: null, index: true },
    visaStatus: { type: String, enum: MEMBER_VISA_STATUSES, default: "Pending", index: true },
    seatStatus: { type: String, enum: MEMBER_SEAT_STATUSES, default: "Confirmed", index: true },
    notes: { type: String, default: "" },
    createdByEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

// Prevent duplicate non-cancelled passenger passport in the same Umrah group
UmrahGroupMemberSchema.index(
  { groupId: 1, passportNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      passportNumber: { $type: "string", $gt: "" },
      seatStatus: { $in: ["Confirmed", "Waitlist"] },
    },
  }
);

export const Agent: Model<IAgent> =
  mongoose.models.Agent || mongoose.model<IAgent>("Agent", AgentSchema);
export const CustomerPassenger: Model<ICustomerPassenger> =
  mongoose.models.CustomerPassenger ||
  mongoose.model<ICustomerPassenger>("CustomerPassenger", CustomerPassengerSchema);
export const FinancialInvoice: Model<IFinancialInvoice> =
  mongoose.models.FinancialInvoice ||
  mongoose.model<IFinancialInvoice>("FinancialInvoice", FinancialInvoiceSchema);
export const PaymentTransaction: Model<IPaymentTransaction> =
  mongoose.models.PaymentTransaction ||
  mongoose.model<IPaymentTransaction>("PaymentTransaction", PaymentTransactionSchema);
export const FinancialAdjustment: Model<IFinancialAdjustment> =
  mongoose.models.FinancialAdjustment ||
  mongoose.model<IFinancialAdjustment>("FinancialAdjustment", FinancialAdjustmentSchema);
export const UmrahGroup: Model<IUmrahGroup> =
  mongoose.models.UmrahGroup || mongoose.model<IUmrahGroup>("UmrahGroup", UmrahGroupSchema);
export const UmrahGroupMember: Model<IUmrahGroupMember> =
  mongoose.models.UmrahGroupMember ||
  mongoose.model<IUmrahGroupMember>("UmrahGroupMember", UmrahGroupMemberSchema);
