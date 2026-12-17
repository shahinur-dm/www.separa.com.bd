import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCompanyData } from "@/lib/public-data";
import type { AppLocale } from "@/lib/utils";
import { PhotoGalleryClient } from "@/components/company/PhotoGalleryClient";

export const dynamic = "force-dynamic";

export default async function PhotoGalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const data = await getCompanyData();

  return (
    <div className="bg-white py-12">
      <div className="mx-auto max-w-7xl px-4">
        <Link href={`/${appLocale}/company`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "প্রতিষ্ঠান পেজে ফিরুন" : "Back to Company"}</span>
        </Link>

        <div className="mt-4 mb-8">
          <h1 className="text-3xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? "ফটো গ্যালারি ও অ্যালবাম" : "Photo Gallery & Albums"}
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "যেকোনো ছবিতে ক্লিক করে বড় করে দেখুন এবং স্লাইড করুন।"
              : "Click any photograph to open the full-screen lightbox with keyboard and mobile swipe navigation."}
          </p>
        </div>

        <PhotoGalleryClient
          albums={data.albums || []}
          assets={data.assets || []}
          locale={appLocale}
        />
      </div>
    </div>
  );
}
