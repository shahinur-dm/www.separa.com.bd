import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getHajjModuleData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { VideoEmbedCard } from "@/components/shared/VideoEmbedCard";
import { connectDB } from "@/lib/db";
import { Video } from "@/models/engagement";

export const dynamic = "force-dynamic";

export default async function HajjHistoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await connectDB();
  const [data, videos] = await Promise.all([
    getHajjModuleData(),
    Video.find({ isPublished: true, category: { $in: ["pilgrim-sendoff", "testimonial"] } }).lean(),
  ]);

  return (
    <div className="bg-white py-12">
      <div className="mx-auto max-w-6xl px-4">
        <Link href={`/${appLocale}/hajj`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "হজ পেজে ফিরুন" : "Back to Hajj"}</span>
        </Link>

        <h1 className="mt-4 text-3xl font-extrabold text-[#062B5B]">
          {appLocale === "bn" ? "হজ ইতিহাস ও যাত্রীদের মতামত" : "Hajj History & Pilgrim Reviews"}
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          {appLocale === "bn"
            ? "পূর্ববর্তী হজ গ্রুপ, গ্যালারি এবং সম্মানিত হাজী সাহেবদের লিখিত ও ভিডিও রিভিউ।"
            : "Previous Hajj groups, photo albums, written feedback, and video testimonials managed via Admin."}
        </p>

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
                <div className="flex gap-2">
                  {r.year && <Badge variant="blue">{r.year}</Badge>}
                  {r.isDemo && <Badge variant="warning">Demo</Badge>}
                </div>
              </div>
              <p className="mt-3 text-sm text-[#0F172A]">&ldquo;{localizeField(r.quote, appLocale)}&rdquo;</p>
              <div className="mt-2 text-xs text-[#64748B]">{r.authorLocation}</div>
            </div>
          ))}
        </div>

        {videos.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-5 text-xl font-bold text-[#062B5B]">
              {appLocale === "bn" ? "ভিডিও অভিজ্ঞতা" : "Pilgrim Video Highlights"}
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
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
          </div>
        )}
      </div>
    </div>
  );
}
