"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, Check, Image as ImageIcon } from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";

interface AssetItem {
  _id: string;
  url: string;
  thumbnailUrl?: string;
  originalName: string;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}) {
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch(`/api/admin/media?q=${encodeURIComponent(search)}`)
      .then((r) => r.json())
      .then((d) => setAssets(d.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, search]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex items-center justify-center bg-[#062B5B]/60 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2 font-bold text-[#062B5B]">
            <ImageIcon className="h-5 w-5 text-[#0057D9]" />
            <span>Select Image from Media Library</span>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-[#64748B] hover:bg-[#EFF6FF]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search library images..."
          />
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-4">
          {loading ? (
            <div className="col-span-full py-10 text-center text-sm text-[#64748B]">Loading media...</div>
          ) : assets.length === 0 ? (
            <div className="col-span-full py-10 text-center text-sm text-[#64748B]">
              No uploaded images found. Upload images in Media Library first.
            </div>
          ) : (
            assets.map((a) => (
              <button
                key={a._id}
                type="button"
                onClick={() => {
                  onSelect(a.url);
                  onClose();
                }}
                className="group relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-50 text-left hover:border-[#0057D9]"
              >
                <div className="relative h-28 w-full bg-slate-100">
                  <Image
                    src={a.thumbnailUrl || a.url}
                    alt={a.originalName}
                    fill
                    sizes="200px"
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <div className="truncate p-2 text-[11px] font-medium text-[#0F172A]">{a.originalName}</div>
                <span className="absolute right-2 top-2 hidden rounded-full bg-[#0057D9] p-1 text-white group-hover:block">
                  <Check className="h-3 w-3" />
                </span>
              </button>
            ))
          )}
        </div>

        <div className="mt-4 flex justify-end border-t border-[#E2E8F0] pt-3">
          <Button variant="outline" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}
