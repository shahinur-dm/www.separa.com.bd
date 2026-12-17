"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { UploadCloud, Trash2, Edit3, RefreshCw, Check, AlertCircle, GripVertical } from "lucide-react";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";

interface MediaAssetDTO {
  _id: string;
  filename: string;
  originalName: string;
  url: string;
  webpUrl?: string;
  avifUrl?: string;
  thumbnailUrl?: string;
  sizeBytes: number;
  width: number;
  height: number;
  albumId?: string | null;
  caption?: { en: string; bn: string };
  altText?: { en: string; bn: string };
  displayOrder: number;
}

interface AlbumDTO {
  _id: string;
  title: { en: string; bn?: string };
}

export function MediaLibraryManager() {
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [albums, setAlbums] = useState<AlbumDTO[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [albumId, setAlbumId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaAssetDTO | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    const [mRes, aRes] = await Promise.all([
      fetch("/api/admin/media"),
      fetch("/api/admin/resource/albums?limit=100"),
    ]);
    const mData = await mRes.json();
    const aData = await aRes.json();
    setAssets(mData.items || []);
    setAlbums(aData.items || []);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  const handleFilesSelected = (files: FileList | null) => {
    if (!files) return;
    const list = Array.from(files);
    setSelectedFiles(list);
    setPreviews(list.map((f) => URL.createObjectURL(f)));
    setError(null);
  };

  const handleUpload = () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    setProgress(0);
    setError(null);
    setSuccessMsg(null);

    const fd = new FormData();
    selectedFiles.forEach((f) => fd.append("files", f));
    if (albumId) fd.append("albumId", albumId);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };
    xhr.onload = () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText);
        setSuccessMsg(`Uploaded & optimized ${res.items?.length || 0} image(s) (WebP + AVIF + Thumbnail).`);
        setSelectedFiles([]);
        setPreviews([]);
        loadData();
      } else {
        try {
          setError(JSON.parse(xhr.responseText).error || "Upload failed");
        } catch {
          setError("Upload failed");
        }
      }
    };
    xhr.onerror = () => {
      setUploading(false);
      setError("Network error during upload");
    };
    xhr.send(fd);
  };

  const handleDelete = async (id: string, force = false) => {
    setError(null);
    const res = await fetch(`/api/admin/media/${id}${force ? "?force=true" : ""}`, { method: "DELETE" });
    const data = await res.json();
    if (res.status === 409) {
      if (window.confirm(`${data.error}\n\nDelete anyway?`)) {
        await handleDelete(id, true);
      }
      return;
    }
    if (!res.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setAssets((prev) => prev.filter((a) => a._id !== id));
  };

  const handleReplace = async (id: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/admin/media/${id}`, { method: "PATCH", body: fd });
    if (res.ok) {
      setSuccessMsg("Image replaced and re-optimized.");
      loadData();
    }
  };

  const handleSaveMeta = async () => {
    if (!editing) return;
    const res = await fetch(`/api/admin/media/${editing._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caption: editing.caption,
        altText: editing.altText,
        albumId: editing.albumId || null,
      }),
    });
    if (res.ok) {
      setEditing(null);
      setSuccessMsg("Image metadata updated.");
      loadData();
    }
  };

  const handleDropReorder = async (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const reordered = [...assets];
    const [moved] = reordered.splice(dragIndex, 1);
    if (!moved) return;
    reordered.splice(targetIdx, 0, moved);
    setAssets(reordered);
    setDragIndex(null);

    await Promise.all(
      reordered.map((item, idx) =>
        fetch(`/api/admin/media/${item._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: idx + 1 }),
        })
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Drag-and-Drop Multi-Upload Box */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFilesSelected(e.dataTransfer.files);
        }}
        className="rounded-2xl border-2 border-dashed border-[#2563EB]/50 bg-[#EFF6FF]/60 p-6 text-center"
      >
        <UploadCloud className="mx-auto h-10 w-10 text-[#0057D9]" />
        <h2 className="mt-2 text-lg font-bold text-[#062B5B]">
          Drag &amp; Drop Multiple Images or Upload from Mobile
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          Automatic resizing, compression, WebP &amp; AVIF generation, thumbnail creation, and aspect-ratio preservation.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Select value={albumId} onChange={(e) => setAlbumId(e.target.value)} className="w-56">
            <option value="">Unassigned / General Library</option>
            {albums.map((a) => (
              <option key={a._id} value={a._id}>{a.title.en}</option>
            ))}
          </Select>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            Select Images
          </Button>
          {selectedFiles.length > 0 && (
            <Button onClick={handleUpload} disabled={uploading} data-testid="upload-media-submit">
              Upload {selectedFiles.length} Image(s)
            </Button>
          )}
        </div>

        {/* Previews before upload */}
        {previews.length > 0 && (
          <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {previews.map((src, i) => (
              <div key={i} className="relative h-20 w-full overflow-hidden rounded-xl border border-[#BFDBFE]">
                <Image
                  src={src}
                  alt="Preview"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* Progress Bar */}
        {uploading && (
          <div className="mx-auto mt-4 max-w-md">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white">
              <div className="h-full bg-[#0057D9] transition-all" style={{ width: `${progress}%` }} />
            </div>
            <div className="mt-1 text-xs font-bold text-[#0057D9]">{progress}%</div>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <Check className="h-4 w-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Asset Grid with Drag-to-Reorder */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {assets.map((asset, idx) => (
          <div
            key={asset._id}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDropReorder(idx)}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs"
          >
            <div className="relative aspect-[4/3] bg-slate-100">
              <Image
                src={asset.thumbnailUrl || asset.url}
                alt={asset.altText?.en || asset.originalName}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                unoptimized
                className="object-cover"
              />
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white">
                <GripVertical className="h-3 w-3" /> #{idx + 1}
              </span>
              {asset.avifUrl && (
                <Badge variant="success" className="absolute right-2 top-2 text-[10px]">
                  WebP + AVIF
                </Badge>
              )}
            </div>
            <div className="flex-1 p-3 text-xs">
              <div className="truncate font-bold text-[#062B5B]">{asset.originalName}</div>
              <div className="mt-0.5 text-[#64748B]">
                {asset.width}×{asset.height} • {Math.round(asset.sizeBytes / 1024)} KB
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Button size="sm" variant="outline" onClick={() => setEditing(asset)} className="h-7 px-2 text-[11px]">
                  <Edit3 className="h-3 w-3" />
                  <span>Edit</span>
                </Button>
                <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] px-2 text-[11px] font-medium hover:bg-[#EFF6FF]">
                  <RefreshCw className="h-3 w-3" />
                  <span>Replace</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleReplace(asset._id, e.target.files[0])}
                  />
                </label>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(asset._id)}
                  className="ml-auto h-7 px-2 text-[11px]"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Metadata Modal */}
      {editing && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex items-center justify-center bg-[#062B5B]/60 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#062B5B]">Edit Image Details</h3>
            <div>
              <label className="mb-1 block text-xs font-semibold">Caption (English)</label>
              <Input
                value={editing.caption?.en || ""}
                onChange={(e) =>
                  setEditing({ ...editing, caption: { en: e.target.value, bn: editing.caption?.bn || "" } })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Caption (Bengali)</label>
              <Input
                value={editing.caption?.bn || ""}
                onChange={(e) =>
                  setEditing({ ...editing, caption: { en: editing.caption?.en || "", bn: e.target.value } })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Alt Text (English)</label>
              <Input
                value={editing.altText?.en || ""}
                onChange={(e) =>
                  setEditing({ ...editing, altText: { en: e.target.value, bn: editing.altText?.bn || "" } })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Alt Text (Bengali)</label>
              <Input
                value={editing.altText?.bn || ""}
                onChange={(e) =>
                  setEditing({ ...editing, altText: { en: editing.altText?.en || "", bn: e.target.value } })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Album</label>
              <Select
                value={editing.albumId || ""}
                onChange={(e) => setEditing({ ...editing, albumId: e.target.value || null })}
              >
                <option value="">None</option>
                {albums.map((a) => (
                  <option key={a._id} value={a._id}>{a.title.en}</option>
                ))}
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={handleSaveMeta}>Save Changes</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
