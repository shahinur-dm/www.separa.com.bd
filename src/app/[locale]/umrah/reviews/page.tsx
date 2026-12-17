import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getUmrahModuleData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { VideoEmbedCard } from "@/components/shared/VideoEmbedCard";
import { connectDB } from "@/lib/db";
import { Video } from "@/models/engagement";

export const dynamic = "force-dynamic";

export default async function UmrahReviewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await connectDB();
  const [data, videos] = await Promise.all([
    getUmrahModuleData(),
    Video.find({ isPublished: true, category: { $in: ["pilgrim-sendoff", "testimonial"] } }).lean(),
  ]);

  return (
    <div className="bg-white py-12">
      <div className="mx-auto max-w-6xl px-4">
        <Link href={`/${appLocale}/umrah`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "ওমরাহ পেজে ফিরুন" : "Back to Umrah"}</span>
        </Link>

        <h1 className="mt-4 text-3xl font-extrabold text-[#062B5B]">
          {appLocale === "bn" ? "ওমরাহ সেবার অভিজ্ঞতা ও রিভিউ" : "Umrah Service Experience & Pilgrim Reviews"}
        </h1>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {(data.reviews || []).map((r: {
            _id: string;
            authorName: string;
            authorLocation: string;
            year?: string;
            quote: { en: string; bn?: string };
            isDemo?: boolean;
          }) => (
            <div key={r._id} className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-6">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#062B5B]">{r.authorName}</span>
                {r.isDemo && <Badge variant="warning">Demo</Badge>}
              </div>
              <p className="mt-3 text-sm text-[#0F172A]">&ldquo;{localizeField(r.quote, appLocale)}&rdquo;</p>
              <div className="mt-2 text-xs text-[#64748B]">{r.authorLocation}</div>
            </div>
          ))}
        </div>

        {videos.length > 0 && (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {videos.map((v) => (
              <VideoEmbedCard
                key={String(v._id)}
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
        )}
      </div>
    </div>
  );
}
