"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, CheckCircle2, AlertCircle } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import type { AppLocale } from "@/lib/utils";

const formSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  phone: z.string().min(7, "Valid phone number is required"),
  email: z.string().email("Invalid email").or(z.literal("")).optional(),
  travelersCount: z.coerce.number().int().min(1).max(200),
  preferredDate: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  bookingType: "hajj" | "umrah" | "tour" | "air-ticket" | "medical";
  itemId?: string;
  itemSlug?: string;
  itemTitle: string;
  sourcePage: string;
  locale: AppLocale;
}

export function BookingModal({
  open,
  onClose,
  bookingType,
  itemId = "",
  itemSlug = "",
  itemTitle,
  sourcePage,
  locale,
}: BookingModalProps) {
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      travelersCount: 1,
      email: "",
      preferredDate: "",
      notes: "",
    },
  });

  if (!open) return null;

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const res = await fetch("/api/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          bookingType,
          itemId,
          itemSlug,
          itemTitle,
          sourcePage,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Submission failed");
        return;
      }
      setReferenceNumber(data.referenceNumber);
      reset();
    } catch {
      setServerError("Network error while submitting booking request.");
    }
  };

  const handleClose = () => {
    setReferenceNumber(null);
    setServerError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#062B5B]/60 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close booking dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <X className="h-5 w-5" />
        </button>

        {referenceNumber ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h3 className="text-xl font-bold text-[#0F172A]">
              {locale === "bn" ? "বুকিং অনুরোধ সফলভাবে গৃহীত হয়েছে" : "Booking Request Recorded"}
            </h3>
            <p className="text-sm text-[#64748B]">
              {locale === "bn"
                ? "আমাদের টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।"
                : "Save this reference number for tracking with our reservation desk:"}
            </p>
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 font-mono text-lg font-bold text-[#0057D9]">
              {referenceNumber}
            </div>
            <Button onClick={handleClose} className="w-full">
              {locale === "bn" ? "বন্ধ করুন" : "Done"}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
                {locale === "bn" ? "বুকিং অনুরোধ" : "Booking Request"}
              </span>
              <h3 id="booking-modal-title" className="mt-1 text-lg font-bold text-[#0F172A]">
                {itemTitle}
              </h3>
            </div>

            {serverError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                {locale === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
              </label>
              <Input {...register("customerName")} placeholder="e.g. Md. Tariqul Islam" />
              {errors.customerName && (
                <p className="mt-1 text-xs text-red-600">{errors.customerName.message}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  {locale === "bn" ? "ফোন নম্বর *" : "Phone / WhatsApp *"}
                </label>
                <Input {...register("phone")} placeholder="+8801..." />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  {locale === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (Optional)"}
                </label>
                <Input {...register("email")} type="email" placeholder="name@example.com" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  {locale === "bn" ? "যাত্রীর সংখ্যা" : "Number of Travelers"}
                </label>
                <Input {...register("travelersCount")} type="number" min={1} max={200} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  {locale === "bn" ? "পছন্দের তারিখ" : "Preferred Date"}
                </label>
                <Input {...register("preferredDate")} type="date" />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                {locale === "bn" ? "অতিরিক্ত নোট" : "Notes / Special Requests"}
              </label>
              <Textarea {...register("notes")} rows={3} placeholder="Room sharing, departure city, questions..." />
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting
                ? locale === "bn"
                  ? "জমা দেওয়া হচ্ছে..."
                  : "Submitting..."
                : locale === "bn"
                  ? "বুকিং অনুরোধ পাঠান"
                  : "Submit Booking Request"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
