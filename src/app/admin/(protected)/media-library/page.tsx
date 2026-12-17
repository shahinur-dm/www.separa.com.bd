import { MediaLibraryManager } from "@/components/admin/MediaLibraryManager";

export default function AdminMediaLibraryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#062B5B]">Media Library</h1>
        <p className="text-sm text-[#64748B]">
          Upload unlimited optimized images, organize into albums, edit bilingual captions/alt text, and drag-and-drop reorder.
        </p>
      </div>
      <MediaLibraryManager />
    </div>
  );
}
