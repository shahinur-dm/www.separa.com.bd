"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type { AppLocale } from "@/lib/utils";

export function ContactFormClient({ locale }: { locale: AppLocale }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceInterest, setServiceInterest] = useState("Hajj & Umrah");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          serviceInterest,
          subject: subject || `${serviceInterest} Inquiry`,
          message,
          sourcePage: `/${locale}/contact`,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Failed to send message");
      else setRefNumber(data.referenceNumber);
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
          {locale === "bn" ? "আপনার বার্তা পাঠানো হয়েছে" : "Inquiry Received Successfully"}
        </h3>
        <div className="mx-auto mt-3 max-w-xs rounded-xl bg-white px-4 py-3 font-mono text-lg font-bold text-[#0057D9]">
          {refNumber}
        </div>
        <Button className="mt-5" onClick={() => setRefNumber(null)}>
          {locale === "bn" ? "আরেকটি বার্তা পাঠান" : "Send Another Inquiry"}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-extrabold text-[#062B5B]">
        {locale === "bn" ? "আমাদের মেসেজ পাঠান" : "Send Us an Inquiry"}
      </h2>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
          </label>
          <Input required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "ফোন / হোয়াটসঅ্যাপ *" : "Phone / WhatsApp *"}
          </label>
          <Input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+8801..." />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "ইমেইল" : "Email"}
          </label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {locale === "bn" ? "সেবার ধরন" : "Service Interest"}
          </label>
          <Select value={serviceInterest} onChange={(e) => setServiceInterest(e.target.value)}>
            <option value="Hajj & Umrah">Hajj 2028 &amp; Umrah</option>
            <option value="Overseas Jobs & Visa">Overseas Jobs &amp; Visa</option>
            <option value="Air Ticket Special Fare">Air Ticket Special Fare</option>
            <option value="Tour Package">Tour Package</option>
            <option value="Medical Support">GAMCA Medical Support</option>
            <option value="Corporate Recruitment">Corporate Employer Demand</option>
          </Select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">
          {locale === "bn" ? "বিষয়" : "Subject"}
        </label>
        <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">
          {locale === "bn" ? "বিস্তারিত বার্তা *" : "Message *"}
        </label>
        <Textarea required value={message} onChange={(e) => setMessage(e.target.value)} rows={4} />
      </div>

      <Button type="submit" disabled={submitting} size="lg" className="w-full" data-testid="submit-contact-inquiry">
        {submitting
          ? locale === "bn"
            ? "পাঠানো হচ্ছে..."
            : "Sending..."
          : locale === "bn"
            ? "বার্তা পাঠান"
            : "Submit Inquiry"}
      </Button>
    </form>
  );
}
