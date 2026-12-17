"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, ExternalLink } from "lucide-react";

interface VideoEmbedCardProps {
  title: string;
  description?: string;
  platform: "youtube" | "facebook";
  videoUrl: string;
  embedId?: string;
  thumbnailUrl?: string;
  watchLabel: string;
}

function extractYouTubeId(url: string, fallbackId?: string): string {
  if (fallbackId) return fallbackId;
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
  return match?.[1] || "";
}

export function VideoEmbedCard({
  title,
  description,
  platform,
  videoUrl,
  embedId,
  thumbnailUrl,
  watchLabel,
}: VideoEmbedCardProps) {
  const [loaded, setLoaded] = useState(false);
  const ytId = platform === "youtube" ? extractYouTubeId(videoUrl, embedId) : "";

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="relative aspect-video bg-[#062B5B]">
        {loaded && platform === "youtube" && ytId ? (
          <iframe
            title={title}
            src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : loaded && platform === "facebook" ? (
          <iframe
            title={title}
            src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(videoUrl)}&show_text=false`}
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            aria-label={`${watchLabel}: ${title}`}
            className="group relative flex h-full w-full items-center justify-center overflow-hidden text-left"
          >
            {thumbnailUrl ? (
              <Image
                src={thumbnailUrl}
                alt={title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : null}
            <div className="absolute inset-0 bg-[#062B5B]/45 transition-colors group-hover:bg-[#062B5B]/35" />
            <div className="relative z-10 flex flex-col items-center gap-2 text-white">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0057D9] shadow-lg transition-transform group-hover:scale-110">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
              <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-semibold">
                {watchLabel}
              </span>
            </div>
          </button>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-bold text-[#0F172A] line-clamp-2">{title}</h4>
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${title} on ${platform}`}
            className="shrink-0 rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
        {description && <p className="mt-1.5 text-xs text-[#64748B] line-clamp-2">{description}</p>}
      </div>
    </div>
  );
}
