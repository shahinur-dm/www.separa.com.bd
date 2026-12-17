import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getHajjModuleData } from "@/lib/public-data";
import type { AppLocale } from "@/lib/utils";
import { HajjRegistrationForm } from "@/components/hajj/HajjRegistrationForm";

export const dynamic = "force-dynamic";

export default async function HajjRegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const data = await getHajjModuleData();

  return (
    <div className="bg-[#EFF6FF]/40 py-12">
      <div className="mx-auto max-w-4xl px-4">
        <Link href={`/${appLocale}/hajj`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "হজ পেজে ফিরুন" : "Back to Hajj"}</span>
        </Link>

        <div className="mt-4 mb-8">
          <h1 className="text-3xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? "হজ নিবন্ধন ও ডকুমেন্ট জমা" : "Hajj Registration & Secure Document Intake"}
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "ধাপ ১ (প্রাক-নিবন্ধন), ধাপ ২ (চূড়ান্ত নিবন্ধন) এবং ধাপ ৩ (প্রশিক্ষণ ও ভিসা) সহায়তার জন্য আবেদন করুন।"
              : "Submit your details and encrypted NID/Passport copies for Step 1 (Pre-Registration), Step 2 (Final Registration), or Step 3 (Post-Registration Training & Visa)."}
          </p>
        </div>

        <HajjRegistrationForm locale={appLocale} packages={data.packages || []} />
      </div>
    </div>
  );
}
