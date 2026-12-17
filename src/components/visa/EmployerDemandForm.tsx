"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import type { AppLocale } from "@/lib/utils";

export function EmployerDemandForm({ locale }: { locale: AppLocale }) {
  const [companyName, setCompanyName] = useState("");
  const [country, setCountry] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [phoneOrWhatsapp, setPhoneOrWhatsapp] = useState("");
  const [jobCategory, setJobCategory] = useState("");
  const [workerPreset, setWorkerPreset] = useState<"10" | "20" | "50+" | "custom">("20");
  const [requiredWorkers, setRequiredWorkers] = useState(20);
  const [salaryDetails, setSalaryDetails] = useState("");
  const [contractDuration, setContractDuration] = useState("2 Years Renewable");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  const selectPreset = (preset: "10" | "20" | "50+" | "custom") => {
    setWorkerPreset(preset);
    if (preset === "10") setRequiredWorkers(10);
    else if (preset === "20") setRequiredWorkers(20);
    else if (preset === "50+") setRequiredWorkers(50);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/employer-demands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          country,
          companyAddress,
          contactPerson,
          designation,
          email,
          phoneOrWhatsapp,
          jobCategory,
          workerPreset,
          requiredWorkers,
          salaryDetails,
          contractDuration,
          additionalRequirements,
          sourcePage: `/${locale}/visa/corporate-clients`,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Failed to submit demand");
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
          {locale === "bn" ? "এমপ্লয়ার ডিমান্ড জমা হয়েছে" : "Employer Demand Submission Recorded"}
        </h3>
        <p className="mt-1 text-sm text-[#64748B]">
          Our SEPARA Overseas Corporate Recruitment Desk will contact you shortly.
        </p>
        <div className="mx-auto mt-4 max-w-xs rounded-xl bg-white px-4 py-3 font-mono text-lg font-bold text-[#0057D9]">
          {refNumber}
        </div>
        <Button className="mt-5" onClick={() => setRefNumber(null)}>
          Submit Another Demand
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Company Name *</label>
          <Input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g. Maldives Island Resort Ltd." />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Country *</label>
          <Input required value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. Maldives / Kuwait / KSA" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Company Address</label>
        <Input value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Contact Person *</label>
          <Input required value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Designation</label>
          <Input value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="HR Manager / Director" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Corporate Email *</label>
          <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Phone / WhatsApp *</label>
          <Input required value={phoneOrWhatsapp} onChange={(e) => setPhoneOrWhatsapp(e.target.value)} placeholder="+960 / +965 / +966..." />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Required Job Category *</label>
          <Input required value={jobCategory} onChange={(e) => setJobCategory(e.target.value)} placeholder="Housekeeping, Waiter, Mason, Driver..." />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Required Workers Quick Select</label>
          <div className="flex flex-wrap gap-2">
            {(["10", "20", "50+", "custom"] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => selectPreset(preset)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                  workerPreset === preset
                    ? "bg-[#0057D9] text-white"
                    : "border border-[#E2E8F0] bg-[#EFF6FF]/60 text-[#062B5B]"
                }`}
              >
                {preset === "custom" ? "Custom" : `${preset} Workers`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold">Exact Worker Quantity *</label>
          <Input
            type="number"
            min={1}
            max={10000}
            value={requiredWorkers}
            onChange={(e) => {
              setWorkerPreset("custom");
              setRequiredWorkers(Number(e.target.value) || 1);
            }}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Salary & Benefits Details</label>
          <Input value={salaryDetails} onChange={(e) => setSalaryDetails(e.target.value)} placeholder="e.g. 450 USD + Accommodation" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Contract Duration</label>
          <Input value={contractDuration} onChange={(e) => setContractDuration(e.target.value)} />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Additional Requirements</label>
        <Textarea value={additionalRequirements} onChange={(e) => setAdditionalRequirements(e.target.value)} rows={3} />
      </div>

      <Button type="submit" disabled={submitting} size="lg" className="w-full" data-testid="submit-employer-demand">
        {submitting ? "Submitting..." : "Submit Employer Demand"}
      </Button>
    </form>
  );
}
