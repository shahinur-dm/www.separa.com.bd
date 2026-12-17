import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { AppLocale } from "@/lib/utils";
import { CustomUmrahBuilder } from "@/components/umrah/CustomUmrahBuilder";

export default async function CustomizeUmrahPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;

  return (
    <div className="bg-[#EFF6FF]/40 py-12">
      <div className="mx-auto max-w-4xl px-4">
        <Link href={`/${appLocale}/umrah`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "ওমরাহ পেজে ফিরুন" : "Back to Umrah"}</span>
        </Link>

        <div className="mt-4 mb-8">
          <h1 className="text-3xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? "কাস্টম ওমরাহ প্যাকেজ বিল্ডার" : "Custom Umrah Package Builder"}
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "৫টি সহজ ধাপে ভ্রমণের মাস, দিন, যাত্রী সংখ্যা ও ০–৮০০ মিটার হোটেল দূরত্ব নির্বাচন করে কোটেশন চান।"
              : "Design your preferred Umrah itinerary in 5 interactive steps. Our team will reply with an accurate verified quotation."}
          </p>
        </div>

        <CustomUmrahBuilder locale={appLocale} />
      </div>
    </div>
  );
}
