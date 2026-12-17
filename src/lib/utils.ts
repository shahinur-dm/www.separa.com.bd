import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import crypto from "crypto";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface LocalizedText {
  en: string;
  bn?: string;
}

export type AppLocale = "en" | "bn";

export function localizeField(
  field: LocalizedText | string | undefined | null,
  locale: AppLocale,
  fallback = ""
): string {
  if (!field) return fallback;
  if (typeof field === "string") return field;
  if (locale === "bn" && field.bn && field.bn.trim().length > 0) {
    return field.bn;
  }
  return field.en || field.bn || fallback;
}

export function formatCurrency(
  amount: number | undefined | null,
  currency = "BDT",
  locale: AppLocale = "en"
): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return locale === "bn" ? "যোগাযোগ করুন" : "Contact Office";
  }
  const intlLocale = locale === "bn" ? "bn-BD" : "en-BD";
  if (currency.toUpperCase() === "BDT") {
    const formatted = new Intl.NumberFormat(intlLocale, {
      maximumFractionDigits: 0,
    }).format(amount);
    return locale === "bn" ? `৳ ${formatted}` : `BDT ${formatted}`;
  }
  return `${new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 0 }).format(amount)} ${currency}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateReferenceNumber(prefix: string): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix.toUpperCase()}-${datePart}-${rand}`;
}

export function normalizeWhatsAppNumber(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizeWhatsAppNumber(phone || "+8801805051199");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatDate(date: Date | string | undefined | null, locale: AppLocale = "en"): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}
