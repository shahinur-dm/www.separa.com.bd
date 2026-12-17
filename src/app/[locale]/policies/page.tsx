import { ShieldCheck, FileText, RefreshCw } from "lucide-react";
import type { AppLocale } from "@/lib/utils";

export default async function PoliciesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;

  return (
    <div className="bg-white py-12">
      <div className="mx-auto max-w-4xl space-y-10 px-4">
        <h1 className="text-3xl font-extrabold text-[#062B5B]">
          {appLocale === "bn"
            ? "গোপনীয়তা নীতি, শর্তাবলী ও রিফান্ড তথ্য"
            : "Privacy Policy, Terms & Conditions & Refund Information"}
        </h1>

        <section id="privacy" className="rounded-2xl border border-[#E2E8F0] p-6">
          <div className="flex items-center gap-2 text-[#0057D9]">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-xl font-bold text-[#062B5B]">Privacy Policy &amp; Document Security</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
            Shukran Air International &amp; SEPARA Overseas collect inquiry, booking, and registration details solely to deliver requested travel, pilgrimage, and recruitment services. Uploaded NID, Passport, and CV files require explicit user consent, are encrypted at rest, never indexed by search engines, and are accessible only to authorized agency personnel.
          </p>
        </section>

        <section id="terms" className="rounded-2xl border border-[#E2E8F0] p-6">
          <div className="flex items-center gap-2 text-[#0057D9]">
            <FileText className="h-5 w-5" />
            <h2 className="text-xl font-bold text-[#062B5B]">Terms &amp; Conditions</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
            All Hajj, Umrah, air ticket, and tour packages are subject to airline seat availability, Saudi/destination government regulations, and official office confirmation. Website booking inquiries generate a tracking reference number and do not constitute final government visa or airline ticket issuance until verified by our reservation desk with an official money receipt.
          </p>
        </section>

        <section id="refund" className="rounded-2xl border border-[#E2E8F0] p-6">
          <div className="flex items-center gap-2 text-[#0057D9]">
            <RefreshCw className="h-5 w-5" />
            <h2 className="text-xl font-bold text-[#062B5B]">Booking, Reissue &amp; Refund Information</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
            Airline ticket reissues and refunds follow the operating carrier&apos;s fare rules. Hotel and visa fees once submitted to ministries or suppliers may be non-refundable per authority policy. Every payment is backed by an official company money receipt.
          </p>
        </section>
      </div>
    </div>
  );
}
