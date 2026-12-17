"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Images } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

interface AlbumDTO {
  _id: string;
  title: LocalizedText;
  category: string;
  description?: LocalizedText;
  coverImage?: string;
}

interface MediaAssetDTO {
  _id: string;
  url: string;
  thumbnailUrl?: string;
  albumId?: string | null;
  caption?: LocalizedText;
  altText?: LocalizedText;
}

export function PhotoGalleryClient({
  albums,
  assets,
  locale,
}: {
  albums: AlbumDTO[];
  assets: MediaAssetDTO[];
  locale: AppLocale;
}) {
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const visibleAssets =
    selectedAlbumId === "all"
      ? assets
      : assets.filter((a) => String(a.albumId || "") === selectedAlbumId);

  const openImage = lightboxIdx !== null ? visibleAssets[lightboxIdx] : null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || lightboxIdx === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    if (diff > 45) {
      setLightboxIdx((i) => (i === null ? null : (i - 1 + visibleAssets.length) % visibleAssets.length));
    } else if (diff < -45) {
      setLightboxIdx((i) => (i === null ? null : (i + 1) % visibleAssets.length));
    }
    touchStartX.current = null;
  };

  return (
    <div className="space-y-8">
      {/* Album Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedAlbumId("all")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
            selectedAlbumId === "all"
              ? "bg-[#0057D9] text-white"
              : "border border-[#E2E8F0] bg-white text-[#062B5B]"
          }`}
        >
          <Images className="h-3.5 w-3.5" />
          <span>{locale === "bn" ? "সকল ছবি" : "All Photos"} ({assets.length})</span>
        </button>
        {albums.map((alb) => (
          <button
            key={alb._id}
            type="button"
            onClick={() => setSelectedAlbumId(alb._id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              selectedAlbumId === alb._id
                ? "bg-[#0057D9] text-white"
                : "border border-[#E2E8F0] bg-white text-[#062B5B] hover:border-[#2563EB]"
            }`}
          >
            {localizeField(alb.title, locale)}
          </button>
        ))}
      </div>

      {/* Photo Grid */}
      {visibleAssets.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-10 text-center text-sm text-[#64748B]">
          No photos in this album yet. Upload photos from Admin Panel &rarr; Media Library / Photo Gallery.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {visibleAssets.map((img, idx) => (
            <button
              key={img._id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-left shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EFF6FF]">
                <Image
                  src={img.thumbnailUrl || img.url}
                  alt={localizeField(img.altText, locale, "Gallery photo")}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              {img.caption && localizeField(img.caption, locale) && (
                <div className="p-3 text-xs font-medium text-[#0F172A] line-clamp-2">
                  {localizeField(img.caption, locale)}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Full-screen Lightbox with Keyboard & Mobile Swipe */}
      {openImage && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/90 p-4 text-white"
        >
          <div className="flex w-full max-w-5xl items-center justify-between pb-3">
            <Badge variant="navy">
              {lightboxIdx + 1} / {visibleAssets.length}
            </Badge>
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setLightboxIdx(null)}
              className="rounded-full bg-white/15 p-2 hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex max-h-[75vh] w-full max-w-5xl items-center justify-center">
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => setLightboxIdx((lightboxIdx - 1 + visibleAssets.length) % visibleAssets.length)}
              className="absolute left-2 z-10 rounded-full bg-black/60 p-2.5 hover:bg-black/80"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <div className="relative h-[70vh] w-full max-w-4xl">
              <Image
                src={openImage.url}
                alt={localizeField(openImage.altText, locale, "Gallery image")}
                fill
                sizes="90vw"
                unoptimized
                className="rounded-xl object-contain"
              />
            </div>

            <button
              type="button"
              aria-label="Next image"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % visibleAssets.length)}
              className="absolute right-2 z-10 rounded-full bg-black/60 p-2.5 hover:bg-black/80"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          {openImage.caption && localizeField(openImage.caption, locale) && (
            <p className="mt-3 max-w-2xl text-center text-sm text-blue-100">
              {localizeField(openImage.caption, locale)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
