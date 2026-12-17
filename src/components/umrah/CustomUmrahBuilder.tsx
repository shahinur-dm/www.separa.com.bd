"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type { AppLocale } from "@/lib/utils";

const EXTRA_SERVICE_OPTIONS = [
  "Umrah Visa Processing",
  "Airport Transfers",
  "Makkah & Madinah City Tour (Ziyarah)",
  "Pre-Departure Training & Da'ee Guide",
  "Shukran Umrah Gift Pack",
];

export function CustomUmrahBuilder({ locale }: { locale: AppLocale }) {
  const [step, setStep] = useState(1);
  const [travelMonth, setTravelMonth] = useState("December");
  const [preferredDate, setPreferredDate] = useState("");
  const [durationDays, setDurationDays] = useState(14);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [makkahDistanceMeters, setMakkahDistanceMeters] = useState(700);
  const [madinahDistanceMeters, setMadinahDistanceMeters] = useState(700);
  const [hotelRating, setHotelRating] = useState("4-Star");
  const [roomSharing, setRoomSharing] = useState("Quad");
  const [foodPreference, setFoodPreference] = useState("Daily Breakfast, Lunch & Dinner (Bengali Menu)");
  const [flightPreference, setFlightPreference] = useState("Saudi Airlines (Direct)");
  const [additionalServices, setAdditionalServices] = useState<string[]>([
    "Umrah Visa Processing",
    "Airport Transfers",
    "Makkah & Madinah City Tour (Ziyarah)",
  ]);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  const toggleService = (item: string) => {
    setAdditionalServices((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async () => {
    setError(null);
    if (fullName.trim().length < 2 || phone.trim().length < 7) {
      setError(
        locale === "bn"
          ? "অনুগ্রহ করে সঠিক নাম এবং ফোন নম্বর লিখুন।"
          : "Please enter a valid full name and phone number."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/custom-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageType: "umrah",
          fullName,
          phone,
          email,
          groupType: adults + children > 1 ? "family" : "individual",
          travelMonth,
          preferredDate,
          durationDays,
          adults,
          children,
          makkahDistanceMeters,
          madinahDistanceMeters,
          hotelRating,
          roomSharing,
          foodPreference,
          flightPreference,
          additionalServices,
          additionalRequirements,
          sourcePage: `/${locale}/umrah/customize`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit quotation request");
      } else {
        setRefNumber(data.referenceNumber);
      }
    } catch {
      setError("Network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  if (refNumber) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-3 text-xl font-bold text-[#0F172A]">
          {locale === "bn" ? "কাস্টম ওমরাহ অনুরোধ জমা হয়েছে" : "Custom Umrah Quote Request Submitted"}
        </h3>
        <p className="mt-1 text-sm text-[#64748B]">
          {locale === "bn"
            ? "আমাদের ওমরাহ ডেস্ক আপনার পছন্দের দূরত্ব ও ফ্লাইট অনুযায়ী সঠিক মূল্য জানাবে।"
            : "Our Umrah specialists will calculate an accurate quotation matching your hotel distance, flight, and traveler counts."}
        </p>
        <div className="mx-auto mt-4 max-w-xs rounded-xl bg-white px-4 py-3 font-mono text-lg font-bold text-[#0057D9]">
          {refNumber}
        </div>
        <Button className="mt-5" onClick={() => { setRefNumber(null); setStep(1); }}>
          {locale === "bn" ? "নতুন কাস্টম প্ল্যান তৈরি করুন" : "Build Another Custom Plan"}
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
      {/* Stepper Indicator */}
      <div className="mb-8 flex items-center justify-between gap-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStep(s)}
            className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition-colors ${
              step === s
                ? "bg-[#0057D9] text-white"
                : step > s
                  ? "bg-[#EFF6FF] text-[#0057D9]"
                  : "bg-slate-100 text-[#64748B]"
            }`}
          >
            {locale === "bn" ? `ধাপ ${s}` : `Step ${s}`}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[#062B5B]">
            {locale === "bn" ? "ধাপ ১: ভ্রমণের মাস ও তারিখ" : "Step 1: Preferred Travel Month & Date"}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "পছন্দের মাস" : "Preferred Travel Month"}
              </label>
              <Select value={travelMonth} onChange={(e) => setTravelMonth(e.target.value)}>
                {["January", "February", "Ramadan", "Shawwal", "Dhul Qadah", "Muharram", "October", "November", "December"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "সম্ভাব্য যাত্রার তারিখ" : "Preferred Departure Date"}
              </label>
              <Input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[#062B5B]">
            {locale === "bn" ? "ধাপ ২: দিন ও যাত্রীর সংখ্যা" : "Step 2: Duration & Travelers"}
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "মোট দিন" : "Number of Days"}
              </label>
              <Input type="number" min={5} max={45} value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value) || 14)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "প্রাপ্তবয়স্ক" : "Adults"}
              </label>
              <Input type="number" min={1} max={100} value={adults} onChange={(e) => setAdults(Number(e.target.value) || 1)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "শিশু" : "Children"}
              </label>
              <Input type="number" min={0} max={50} value={children} onChange={(e) => setChildren(Number(e.target.value) || 0)} />
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <h3 className="text-lg font-bold text-[#062B5B]">
            {locale === "bn" ? "ধাপ ৩: হোটেলের দূরত্ব ও মান (০–৮০০ মিটার)" : "Step 3: Hotel Distance (0–800m) & Room Preference"}
          </h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-4">
              <div className="flex justify-between text-xs font-bold text-[#062B5B]">
                <span>{locale === "bn" ? "মক্কা হোটেল দূরত্ব" : "Makkah Hotel Distance"}</span>
                <span className="text-[#0057D9]">{makkahDistanceMeters} m</span>
              </div>
              <input
                type="range"
                min={0}
                max={800}
                step={50}
                value={makkahDistanceMeters}
                onChange={(e) => setMakkahDistanceMeters(Number(e.target.value))}
                className="mt-3 w-full accent-[#0057D9]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#64748B]">
                <span>0m (Haram Courtyard)</span>
                <span>800m</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-4">
              <div className="flex justify-between text-xs font-bold text-[#062B5B]">
                <span>{locale === "bn" ? "মদিনা হোটেল দূরত্ব" : "Madinah Hotel Distance"}</span>
                <span className="text-[#0057D9]">{madinahDistanceMeters} m</span>
              </div>
              <input
                type="range"
                min={0}
                max={800}
                step={50}
                value={madinahDistanceMeters}
                onChange={(e) => setMadinahDistanceMeters(Number(e.target.value))}
                className="mt-3 w-full accent-[#0057D9]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#64748B]">
                <span>0m (Markaziyah)</span>
                <span>800m</span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "হোটেল মান" : "Hotel Rating"}
              </label>
              <Select value={hotelRating} onChange={(e) => setHotelRating(e.target.value)}>
                <option value="3-Star">3-Star Economy</option>
                <option value="4-Star">4-Star Standard</option>
                <option value="5-Star">5-Star Luxury</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "রুম শেয়ারিং" : "Room Sharing"}
              </label>
              <Select value={roomSharing} onChange={(e) => setRoomSharing(e.target.value)}>
                <option value="Quad">Quad (4-Bed)</option>
                <option value="Triple">Triple (3-Bed)</option>
                <option value="Double">Double (2-Bed)</option>
              </Select>
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[#062B5B]">
            {locale === "bn" ? "ধাপ ৪: খাবার, ফ্লাইট ও অতিরিক্ত সেবা" : "Step 4: Food, Flight & Additional Services"}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "খাবারের ধরন" : "Food Preference"}
              </label>
              <Select value={foodPreference} onChange={(e) => setFoodPreference(e.target.value)}>
                <option value="Daily Breakfast, Lunch & Dinner (Bengali Menu)">Daily Breakfast, Lunch & Dinner (Bengali Menu)</option>
                <option value="Hotel Buffet Breakfast Only">Hotel Buffet Breakfast Only</option>
                <option value="No Meal Plan">No Meal Plan</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "bn" ? "ফ্লাইট পছন্দ" : "Flight Preference"}
              </label>
              <Select value={flightPreference} onChange={(e) => setFlightPreference(e.target.value)}>
                <option value="Saudi Airlines (Direct)">Saudi Airlines (Direct)</option>
                <option value="Biman Bangladesh (Direct)">Biman Bangladesh (Direct)</option>
                <option value="Transit Economical Carrier">Transit Economical Carrier</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold">
              {locale === "bn" ? "অতিরিক্ত সেবা নির্বাচন করুন" : "Additional Services"}
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {EXTRA_SERVICE_OPTIONS.map((item) => (
                <label
                  key={item}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-medium hover:bg-[#EFF6FF]"
                >
                  <input
                    type="checkbox"
                    checked={additionalServices.includes(item)}
                    onChange={() => toggleService(item)}
                    className="h-4 w-4 accent-[#0057D9]"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[#062B5B]">
            {locale === "bn" ? "ধাপ ৫: আপনার তথ্য ও সারসংক্ষেপ" : "Step 5: Customer Details & Request Summary"}
          </h3>

          <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs text-[#062B5B]">
            <div className="grid gap-2 sm:grid-cols-2">
              <div><strong>Month:</strong> {travelMonth} {preferredDate && `(${preferredDate})`}</div>
              <div><strong>Duration:</strong> {durationDays} Days ({adults} Adults, {children} Children)</div>
              <div><strong>Makkah Distance:</strong> {makkahDistanceMeters}m ({hotelRating})</div>
              <div><strong>Madinah Distance:</strong> {madinahDistanceMeters}m ({roomSharing})</div>
              <div><strong>Flight:</strong> {flightPreference}</div>
              <div><strong>Food:</strong> {foodPreference}</div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name *</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your Name" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone / WhatsApp *</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+8801..." />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Email (Optional)</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Additional Notes</label>
            <Textarea value={additionalRequirements} onChange={(e) => setAdditionalRequirements(e.target.value)} rows={2} />
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="mt-8 flex items-center justify-between border-t border-[#E2E8F0] pt-5">
        <Button
          variant="outline"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{locale === "bn" ? "পূর্ববর্তী" : "Previous"}</span>
        </Button>

        {step < 5 ? (
          <Button onClick={() => setStep((s) => Math.min(5, s + 1))}>
            <span>{locale === "bn" ? "পরবর্তী ধাপ" : "Next Step"}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={submitting} data-testid="submit-custom-umrah">
            {submitting
              ? locale === "bn"
                ? "জমা হচ্ছে..."
                : "Submitting..."
              : locale === "bn"
                ? "কাস্টম কোটেশন জমা দিন"
                : "Submit Custom Quote Request"}
          </Button>
        )}
      </div>
    </div>
  );
}
