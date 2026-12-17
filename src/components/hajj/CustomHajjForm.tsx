"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type { AppLocale } from "@/lib/utils";

const schema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(7, "Valid phone number is required"),
  email: z.string().email("Valid email").or(z.literal("")).optional(),
  groupType: z.enum(["individual", "family", "vip"]),
  adults: z.coerce.number().int().min(1).max(200),
  hotelRating: z.string().min(1),
  roomSharing: z.string().min(1),
  durationDays: z.coerce.number().int().min(10).max(60),
  additionalRequirements: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function CustomHajjForm({ locale, hajjYear }: { locale: AppLocale; hajjYear: string }) {
  const [refNumber, setRefNumber] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      groupType: "family",
      adults: 4,
      hotelRating: "4-Star",
      roomSharing: "Quad",
      durationDays: 35,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const res = await fetch("/api/public/custom-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          packageType: "hajj",
          travelMonth: `Hajj ${hajjYear}`,
          sourcePage: `/${locale}/hajj/customize`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request");
        return;
      }
      setRefNumber(data.referenceNumber);
      reset();
    } catch {
      setError("Network error occurred.");
    }
  };

  if (refNumber) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-3 text-xl font-bold text-[#0F172A]">
          {locale === "bn" ? "কাস্টম হজ কোটেশন গৃহীত হয়েছে" : "Custom Hajj Quote Request Received"}
        </h3>
        <p className="mt-1 text-sm text-[#64748B]">
          {locale === "bn"
            ? "আপনার অনুরোধকৃত হোটেল ও সময়সূচি অনুযায়ী আমাদের টিম যোগাযোগ করবে।"
            : "Our Hajj consultation desk will prepare a tailored quotation based on your preferences."}
        </p>
        <div className="mx-auto mt-4 max-w-xs rounded-xl bg-white px-4 py-3 font-mono text-lg font-bold text-[#0057D9] shadow-xs">
          {refNumber}
        </div>
        <Button className="mt-5" onClick={() => setRefNumber(null)}>
          {locale === "bn" ? "আরেকটি অনুরোধ পাঠান" : "Submit Another Request"}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            {locale === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
          </label>
          <Input {...register("fullName")} placeholder="Md. Abdul Karim" />
          {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            {locale === "bn" ? "ফোন / হোয়াটসঅ্যাপ *" : "Phone Number *"}
          </label>
          <Input {...register("phone")} placeholder="+8801..." />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            {locale === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (Optional)"}
          </label>
          <Input {...register("email")} type="email" placeholder="name@example.com" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            {locale === "bn" ? "গ্রুপের ধরন" : "Group Type"}
          </label>
          <Select {...register("groupType")}>
            <option value="family">{locale === "bn" ? "ফ্যামিলি গ্রুপ" : "Family Group"}</option>
            <option value="vip">{locale === "bn" ? "ভিআইপি গ্রুপ" : "VIP Group"}</option>
            <option value="individual">{locale === "bn" ? "একক যাত্রী" : "Individual"}</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            {locale === "bn" ? "যাত্রীর সংখ্যা" : "Number of Travelers"}
          </label>
          <Input {...register("adults")} type="number" min={1} max={200} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            {locale === "bn" ? "পছন্দের হোটেল মান" : "Preferred Hotel Rating"}
          </label>
          <Select {...register("hotelRating")}>
            <option value="3-Star">3-Star Standard</option>
            <option value="4-Star">4-Star Near Haram</option>
            <option value="5-Star">5-Star Haram Courtyard</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            {locale === "bn" ? "রুম শেয়ারিং" : "Room Sharing Preference"}
          </label>
          <Select {...register("roomSharing")}>
            <option value="Quad">Quad (4 Bed)</option>
            <option value="Triple">Triple (3 Bed)</option>
            <option value="Double">Double / Twin (2 Bed)</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            {locale === "bn" ? "সময়কাল (দিন)" : "Duration (Days)"}
          </label>
          <Input {...register("durationDays")} type="number" min={10} max={60} />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
          {locale === "bn" ? "অতিরিক্ত চাহিদা" : "Additional Requirements"}
        </label>
        <Textarea
          {...register("additionalRequirements")}
          rows={3}
          placeholder="Wheelchair support, elderly care, specific flight preference..."
        />
      </div>

      <Button type="submit" disabled={isSubmitting} size="lg" className="w-full">
        {isSubmitting
          ? locale === "bn"
            ? "জমা হচ্ছে..."
            : "Submitting..."
          : locale === "bn"
            ? "কাস্টম হজ কোটেশন চান"
            : "Request Custom Quote"}
      </Button>
    </form>
  );
}
