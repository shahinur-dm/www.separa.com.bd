import type { InvoicePaymentStatus } from "./constants";

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

export function bdtToPaisa(amountBdt: number | string): number {
  const num = typeof amountBdt === "string" ? Number(amountBdt.replace(/,/g, "").trim()) : Number(amountBdt);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100);
}

export function paisaToBdt(paisa: number): number {
  return Math.round(paisa) / 100;
}

export function formatBdtFromPaisa(paisa: number): string {
  const bdt = paisaToBdt(paisa || 0);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: bdt % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(bdt);
  return `BDT ${formatted}`;
}

export function maskPassport(passportNumber?: string | null): string {
  const clean = (passportNumber || "").trim().toUpperCase();
  if (!clean) return "";
  if (clean.length <= 4) return "****";
  return `${clean.slice(0, 2)}${"*".repeat(Math.max(2, clean.length - 4))}${clean.slice(-2)}`;
}

/** Shifts UTC instant into Asia/Dhaka wall-clock calendar date at 00:00:00 UTC for day diff calculations. */
function toDhakaDayEpoch(date: Date): number {
  const shifted = new Date(date.getTime() + DHAKA_OFFSET_MS);
  return Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
}

export function getDhakaTodayBounds(ref = new Date()): { start: Date; end: Date } {
  const shifted = new Date(ref.getTime() + DHAKA_OFFSET_MS);
  const startUtcMs =
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate(), 0, 0, 0, 0) -
    DHAKA_OFFSET_MS;
  const endUtcMs = startUtcMs + 24 * 60 * 60 * 1000 - 1;
  return { start: new Date(startUtcMs), end: new Date(endUtcMs) };
}

export function getDhakaMonthBounds(ref = new Date()): { start: Date; end: Date } {
  const shifted = new Date(ref.getTime() + DHAKA_OFFSET_MS);
  const startUtcMs =
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), 1, 0, 0, 0, 0) - DHAKA_OFFSET_MS;
  const nextMonthUtcMs =
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, 1, 0, 0, 0, 0) - DHAKA_OFFSET_MS;
  return { start: new Date(startUtcMs), end: new Date(nextMonthUtcMs - 1) };
}

export type DueAgingBucket =
  | "Unspecified"
  | "Settled"
  | "Not yet due"
  | "Due today"
  | "1-7 days overdue"
  | "8-15 days overdue"
  | "16-30 days overdue"
  | "31-60 days overdue"
  | "61-90 days overdue"
  | "Over 90 days overdue";

export function computeDueAging(
  dueDate: Date | string | null | undefined,
  outstandingPaisa: number,
  now = new Date()
): { dueDays: number | null; agingBucket: DueAgingBucket; isOverdue: boolean } {
  if (outstandingPaisa <= 0) {
    return { dueDays: 0, agingBucket: "Settled", isOverdue: false };
  }
  if (!dueDate) {
    return { dueDays: null, agingBucket: "Unspecified", isOverdue: false };
  }
  const parsedDue = dueDate instanceof Date ? dueDate : new Date(dueDate);
  if (Number.isNaN(parsedDue.getTime())) {
    return { dueDays: null, agingBucket: "Unspecified", isOverdue: false };
  }

  const diffDays = Math.floor((toDhakaDayEpoch(now) - toDhakaDayEpoch(parsedDue)) / 86400000);
  if (diffDays < 0) return { dueDays: diffDays, agingBucket: "Not yet due", isOverdue: false };
  if (diffDays === 0) return { dueDays: 0, agingBucket: "Due today", isOverdue: false };
  if (diffDays <= 7) return { dueDays: diffDays, agingBucket: "1-7 days overdue", isOverdue: true };
  if (diffDays <= 15) return { dueDays: diffDays, agingBucket: "8-15 days overdue", isOverdue: true };
  if (diffDays <= 30) return { dueDays: diffDays, agingBucket: "16-30 days overdue", isOverdue: true };
  if (diffDays <= 60) return { dueDays: diffDays, agingBucket: "31-60 days overdue", isOverdue: true };
  if (diffDays <= 90) return { dueDays: diffDays, agingBucket: "61-90 days overdue", isOverdue: true };
  return { dueDays: diffDays, agingBucket: "Over 90 days overdue", isOverdue: true };
}

export type FlightRiskLevel = "none" | "warning_7d" | "critical_72h";

export function computeFlightRisk(
  flightDate: Date | string | null | undefined,
  travelStatus: "scheduled" | "completed" | "cancelled" | undefined,
  outstandingPaisa: number,
  now = new Date()
): { riskLevel: FlightRiskLevel; hoursUntilDeparture: number | null } {
  if (outstandingPaisa <= 0 || travelStatus === "cancelled" || travelStatus === "completed") {
    return { riskLevel: "none", hoursUntilDeparture: null };
  }
  if (!flightDate) return { riskLevel: "none", hoursUntilDeparture: null };
  const dep = flightDate instanceof Date ? flightDate : new Date(flightDate);
  if (Number.isNaN(dep.getTime())) return { riskLevel: "none", hoursUntilDeparture: null };

  const diffMs = dep.getTime() - now.getTime();
  // Exclude completed past departures
  if (diffMs < 0) return { riskLevel: "none", hoursUntilDeparture: null };

  const hours = Math.round((diffMs / 3600000) * 10) / 10;
  if (hours <= 72) return { riskLevel: "critical_72h", hoursUntilDeparture: hours };
  if (hours <= 7 * 24) return { riskLevel: "warning_7d", hoursUntilDeparture: hours };
  return { riskLevel: "none", hoursUntilDeparture: hours };
}

export function deriveInvoicePaymentStatus(params: {
  netBilledPaisa: number;
  netPaidPaisa: number;
  dueDate?: Date | string | null;
  isCancelled?: boolean;
  now?: Date;
}): {
  outstandingPaisa: number;
  paymentStatus: InvoicePaymentStatus;
  isOverdue: boolean;
  isPartiallyPaid: boolean;
  paymentProgressPct: number;
} {
  if (params.isCancelled) {
    return {
      outstandingPaisa: 0,
      paymentStatus: "Cancelled",
      isOverdue: false,
      isPartiallyPaid: false,
      paymentProgressPct: 0,
    };
  }
  const billed = Math.max(0, Math.round(params.netBilledPaisa));
  const paid = Math.max(0, Math.round(params.netPaidPaisa));
  const outstandingPaisa = Math.max(0, billed - paid);
  const progress =
    billed > 0 ? Math.min(100, Math.round((paid / billed) * 10000) / 100) : paid > 0 ? 100 : 0;

  if (billed === 0 || outstandingPaisa === 0) {
    return {
      outstandingPaisa: 0,
      paymentStatus: "Paid",
      isOverdue: false,
      isPartiallyPaid: false,
      paymentProgressPct: progress,
    };
  }

  const aging = computeDueAging(params.dueDate, outstandingPaisa, params.now || new Date());
  const isPartiallyPaid = paid > 0 && outstandingPaisa > 0;

  if (aging.isOverdue) {
    return {
      outstandingPaisa,
      paymentStatus: "Overdue",
      isOverdue: true,
      isPartiallyPaid,
      paymentProgressPct: progress,
    };
  }

  if (isPartiallyPaid) {
    return {
      outstandingPaisa,
      paymentStatus: "Partially Paid",
      isOverdue: false,
      isPartiallyPaid: true,
      paymentProgressPct: progress,
    };
  }

  return {
    outstandingPaisa,
    paymentStatus: "Unpaid",
    isOverdue: false,
    isPartiallyPaid: false,
    paymentProgressPct: 0,
  };
}
