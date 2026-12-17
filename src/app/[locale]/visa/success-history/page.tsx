import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { getVisaRecruitmentData } from "@/lib/public-data";
import { localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { VideoEmbedCard } from "@/components/shared/VideoEmbedCard";
import { connectDB } from "@/lib/db";
import { Video } from "@/models/engagement";

export const dynamic = "force-dynamic";

export default async function SuccessHistoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  await connectDB();
  const [data, videos] = await Promise.all([
    getVisaRecruitmentData(),
    Video.find({ isPublished: true, category: "worker-deployment" }).lean(),
  ]);

  return (
    <div className="bg-white py-12">
      <div className="mx-auto max-w-6xl px-4">
        <Link href={`/${appLocale}/visa`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0057D9] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "ভিসা ও চাকরি পেজে ফিরুন" : "Back to Visa & Jobs"}</span>
        </Link>

        <h1 className="mt-4 text-3xl font-extrabold text-[#062B5B]">
          {appLocale === "bn" ? "সফল কর্মী প্রেরণ ইতিহাস ও রিভিউ" : "Overseas Success History & Reviews"}
        </h1>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {(data.stories || []).map((s: {
            _id: string;
            country: string;
            title: { en: string; bn?: string };
            role: { en: string; bn?: string };
            summary: { en: string; bn?: string };
            images: string[];
            isDemo?: boolean;
          }) => (
            <div key={s._id} className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
              <div className="relative h-52 overflow-hidden bg-[#062B5B]">
                <Image
                  src={s.images?.[0] || "/images/demo/gallery-deployment.webp"}
                  alt={localizeField(s.title, appLocale)}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-6">
                <div className="flex gap-2">
                  <Badge variant="blue">{s.country}</Badge>
                  {s.isDemo && <Badge variant="warning">Demo</Badge>}
                </div>
                <h2 className="mt-2 text-lg font-bold text-[#062B5B]">{localizeField(s.title, appLocale)}</h2>
                <p className="mt-1 text-xs font-semibold text-[#0057D9]">{localizeField(s.role, appLocale)}</p>
                <p className="mt-2 text-sm text-[#64748B]">{localizeField(s.summary, appLocale)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {(data.reviews || []).map((r: {
            _id: string;
            authorName: string;
            authorLocation: string;
            quote: { en: string; bn?: string };
            isDemo?: boolean;
          }) => (
            <div key={r._id} className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-6">
              <p className="text-sm text-[#0F172A]">&ldquo;{localizeField(r.quote, appLocale)}&rdquo;</p>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-bold text-[#062B5B]">{r.authorName} • {r.authorLocation}</span>
                {r.isDemo && <Badge variant="warning">Demo</Badge>}
              </div>
            </div>
          ))}
        </div>

        {videos.length > 0 && (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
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
