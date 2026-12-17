import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCompanyData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { VideoEmbedCard } from "@/components/shared/VideoEmbedCard";

export const dynamic = "force-dynamic";

export default async function VideoGalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const data = await getCompanyData();

  return (
    <div className="bg-[#EFF6FF]/40 py-12">
      <div className="mx-auto max-w-7xl px-4">
        <Link href={`/${appLocale}/company`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "প্রতিষ্ঠান পেজে ফিরুন" : "Back to Company"}</span>
        </Link>

        <div className="mt-4 mb-8">
          <h1 className="text-3xl font-extrabold text-[#062B5B]">
            {appLocale === "bn" ? "প্রতিষ্ঠানের কার্যক্রম ও ভিডিও গ্যালারি" : "Company Activities & Video Gallery"}
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {appLocale === "bn"
              ? "ইউটিউব এবং ফেসবুক ভিডিও — দ্রুত লোডিংয়ের জন্য ক্লিক করে দেখুন।"
              : "Pilgrim send-offs, overseas worker deployments, office route video, and testimonials."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(data.videos || []).map((v: {
            _id: string;
            title: { en: string; bn?: string };
            description?: { en: string; bn?: string };
            platform: "youtube" | "facebook";
            videoUrl: string;
            embedId?: string;
            thumbnailUrl?: string;
          }) => (
            <VideoEmbedCard
              key={v._id}
              title={localizeField(v.title, appLocale)}
              description={localizeField(v.description, appLocale)}
              platform={v.platform}
              videoUrl={v.videoUrl}
              embedId={v.embedId}
              thumbnailUrl={v.thumbnailUrl}
              watchLabel={appLocale === "bn" ? "ভিডিও দেখুন" : "Watch Video"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
