import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSiteShellData } from "@/lib/public-data";
import type { AppLocale } from "@/lib/utils";
import { CustomHajjForm } from "@/components/hajj/CustomHajjForm";

export const dynamic = "force-dynamic";

export default async function CustomizeHajjPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const shell = await getSiteShellData();
  const hajjYear = shell.settings?.defaultHajjYear || "2028";

  return (
    <div className="bg-[#EFF6FF]/40 py-12">
      <div className="mx-auto max-w-4xl px-4">
        <Link href={`/${appLocale}/hajj`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "হজ পেজে ফিরুন" : "Back to Hajj"}</span>
        </Link>

        <div className="mt-4 mb-8">
          <h1 className="text-3xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? `কাস্টম হজ ${hajjYear} প্যাকেজ অনুরোধ` : `Customize Hajj ${hajjYear} Package`}
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "পরিবার বা ভিআইপি গ্রুপের জন্য হোটেল মান, রুম শেয়ারিং ও সময়কাল উল্লেখ করে কোটেশন চান।"
              : "Tailored for families and VIP groups. Specify hotel rating, room sharing, duration, and special needs."}
          </p>
        </div>

        <CustomHajjForm locale={appLocale} hajjYear={hajjYear} />
      </div>
    </div>
  );
}
