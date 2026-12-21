"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  Star,
  Globe,
  FileEdit,
  FolderKanban,
  Upload,
  Image as ImageIcon,
  X,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

function Label({
  children,
  htmlFor,
}: {
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-xs font-semibold text-[#0F172A]">
      {children}
    </label>
  );
}
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { RichTextEditor } from "@/components/admin/blog/RichTextEditor";
import { slugify } from "@/lib/utils";

interface BlogCategoryItem {
  _id: string;
  name: { en: string; bn: string };
  slug: string;
  description?: { en: string; bn: string };
  displayOrder: number;
  isActive: boolean;
  blogCount?: number;
}

interface BlogItem {
  _id: string;
  title: { en: string; bn: string };
  slug: string;
  categorySlug: string;
  categoryName?: { en: string; bn: string };
  featuredImage: string;
  imageAlt?: { en: string; bn: string };
  shortDescription?: { en: string; bn: string };
  contentHtml?: { en: string; bn: string };
  authorName: string;
  tags?: string[];
  publishedAt?: string;
  isFeatured: boolean;
  status: "draft" | "published";
  seoMetaTitle?: { en: string; bn: string };
  seoMetaDescription?: { en: string; bn: string };
  ogImage?: string;
  readingTimeMinutes?: number;
  updatedAt?: string;
}

interface BlogFormState {
  titleEn: string;
  titleBn: string;
  slug: string;
  categorySlug: string;
  featuredImage: string;
  imageAltEn: string;
  imageAltBn: string;
  shortDescEn: string;
  shortDescBn: string;
  contentEn: string;
  contentBn: string;
  authorName: string;
  tagsText: string;
  publishedAt: string;
  isFeatured: boolean;
  status: "draft" | "published";
  seoTitleEn: string;
  seoTitleBn: string;
  seoDescEn: string;
  seoDescBn: string;
  ogImage: string;
}

const emptyBlogForm = (defaultCat = "hajj"): BlogFormState => ({
  titleEn: "",
  titleBn: "",
  slug: "",
  categorySlug: defaultCat,
  featuredImage: "/images/demo/hero-tours.webp",
  imageAltEn: "",
  imageAltBn: "",
  shortDescEn: "",
  shortDescBn: "",
  contentEn: "",
  contentBn: "",
  authorName: "Shukran & SEPARA Editorial Team",
  tagsText: "",
  publishedAt: new Date().toISOString().slice(0, 10),
  isFeatured: false,
  status: "draft",
  seoTitleEn: "",
  seoTitleBn: "",
  seoDescEn: "",
  seoDescBn: "",
  ogImage: "",
});

export function BlogManagerClient({
  canCreate,
  canEdit,
  canPublish,
  canDelete,
}: {
  canCreate: boolean;
  canEdit: boolean;
  canPublish: boolean;
  canDelete: boolean;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"all" | "editor" | "categories">("all");
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);
  const [summary, setSummary] = useState({ publishedCount: 0, draftCount: 0, featuredCount: 0 });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Filters
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<BlogFormState>(emptyBlogForm("hajj"));
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<"featuredImage" | "ogImage" | null>(null);
  const [pickerTarget, setPickerTarget] = useState<"featuredImage" | "ogImage" | null>(null);

  // Preview state
  const [previewBlog, setPreviewBlog] = useState<{
    titleEn: string;
    titleBn: string;
    featuredImage: string;
    authorName: string;
    categorySlug: string;
    status: string;
    contentEn: string;
    contentBn: string;
  } | null>(null);
  const [previewLang, setPreviewLang] = useState<"en" | "bn">("en");

  // Category modal/form state
  const [catEditingId, setCatEditingId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({
    nameEn: "",
    nameBn: "",
    slug: "",
    descEn: "",
    descBn: "",
    displayOrder: "0",
    isActive: true,
  });
  const [savingCat, setSavingCat] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (statusFilter !== "all") sp.set("status", statusFilter);
      if (categoryFilter !== "all") sp.set("category", categoryFilter);
      if (featuredOnly) sp.set("featured", "true");
      sp.set("limit", "100");

      const [blogsRes, catsRes] = await Promise.all([
        fetch(`/api/admin/blogs?${sp.toString()}`),
        fetch("/api/admin/blog-categories"),
      ]);
      const blogsJson = await blogsRes.json();
      const catsJson = await catsRes.json();
      if (blogsRes.ok) {
        setBlogs(blogsJson.items || []);
        setSummary(blogsJson.summary || { publishedCount: 0, draftCount: 0, featuredCount: 0 });
      }
      if (catsRes.ok) {
        setCategories(catsJson.items || []);
      }
    } catch {
      setFeedback({ type: "err", text: "Failed to load blogs and categories." });
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, categoryFilter, featuredOnly]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Honor ?action=new and ?tab=categories navigation from sidebar
  useEffect(() => {
    const action = searchParams.get("action");
    const tab = searchParams.get("tab");
    if (action === "new" && canCreate) {
      setEditingId(null);
      setSlugTouched(false);
      setForm(emptyBlogForm(categories[0]?.slug || "hajj"));
      setActiveTab("editor");
    } else if (tab === "categories") {
      setActiveTab("categories");
    } else if (tab === "editor") {
      setActiveTab("editor");
    } else if (!action && !tab) {
      setActiveTab("all");
    }
  }, [searchParams, canCreate, categories]);

  const openNewEditor = () => {
    setEditingId(null);
    setSlugTouched(false);
    setForm(emptyBlogForm(categories[0]?.slug || "hajj"));
    setFeedback(null);
    setActiveTab("editor");
    router.replace("/admin/blogs?action=new");
  };

  const openEditBlog = async (blogId: string) => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/blogs/${blogId}`);
      const d = await res.json();
      if (!res.ok || !d.item) {
        setFeedback({ type: "err", text: d.error || "Unable to load blog details." });
        return;
      }
      const b: BlogItem = d.item;
      setEditingId(b._id);
      setSlugTouched(true);
      setForm({
        titleEn: b.title?.en || "",
        titleBn: b.title?.bn || "",
        slug: b.slug || "",
        categorySlug: b.categorySlug || categories[0]?.slug || "hajj",
        featuredImage: b.featuredImage || "/images/demo/hero-tours.webp",
        imageAltEn: b.imageAlt?.en || "",
        imageAltBn: b.imageAlt?.bn || "",
        shortDescEn: b.shortDescription?.en || "",
        shortDescBn: b.shortDescription?.bn || "",
        contentEn: b.contentHtml?.en || "",
        contentBn: b.contentHtml?.bn || "",
        authorName: b.authorName || "Shukran & SEPARA Editorial Team",
        tagsText: (b.tags || []).join(", "),
        publishedAt: b.publishedAt ? new Date(b.publishedAt).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        isFeatured: Boolean(b.isFeatured),
        status: b.status || "draft",
        seoTitleEn: b.seoMetaTitle?.en || "",
        seoTitleBn: b.seoMetaTitle?.bn || "",
        seoDescEn: b.seoMetaDescription?.en || "",
        seoDescBn: b.seoMetaDescription?.bn || "",
        ogImage: b.ogImage || "",
      });
      setActiveTab("editor");
    } catch {
      setFeedback({ type: "err", text: "Failed to load blog editor data." });
    }
  };

  const handleUploadImage = async (file: File, target: "featuredImage" | "ogImage") => {
    setUploadingField(target);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altEn", form.imageAltEn || form.titleEn || file.name);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const d = await res.json();
      if (!res.ok || !d.items?.[0]?.url) {
        setFeedback({ type: "err", text: d.error || "Image upload failed." });
        return;
      }
      setForm((prev) => ({
        ...prev,
        [target]: d.items[0].url,
        ...(target === "featuredImage" && !prev.ogImage ? { ogImage: d.items[0].url } : {}),
      }));
      setFeedback({ type: "ok", text: "Image uploaded and optimized to WebP/AVIF." });
    } catch {
      setFeedback({ type: "err", text: "Image upload failed." });
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveBlog = async (statusOverride?: "draft" | "published") => {
    if (!form.titleEn.trim()) {
      setFeedback({ type: "err", text: "English blog title is required." });
      return;
    }
    const desiredStatus = statusOverride || form.status;
    setSaving(true);
    setFeedback(null);

    const payload = {
      title: { en: form.titleEn.trim(), bn: form.titleBn.trim() },
      slug: (form.slug || slugify(form.titleEn)).trim(),
      categorySlug: form.categorySlug,
      featuredImage: form.featuredImage.trim() || "/images/demo/hero-tours.webp",
      imageAlt: { en: form.imageAltEn.trim(), bn: form.imageAltBn.trim() },
      shortDescription: { en: form.shortDescEn.trim(), bn: form.shortDescBn.trim() },
      contentHtml: { en: form.contentEn, bn: form.contentBn },
      authorName: form.authorName.trim() || "Shukran & SEPARA Editorial Team",
      tags: form.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      publishedAt: form.publishedAt || undefined,
      isFeatured: form.isFeatured,
      status: desiredStatus,
      seoMetaTitle: { en: form.seoTitleEn.trim(), bn: form.seoTitleBn.trim() },
      seoMetaDescription: { en: form.seoDescEn.trim(), bn: form.seoDescBn.trim() },
      ogImage: form.ogImage.trim(),
    };

    try {
      const res = await fetch(editingId ? `/api/admin/blogs/${editingId}` : "/api/admin/blogs", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: d.error || "Unable to save blog." });
        return;
      }

      setFeedback({
        type: "ok",
        text: `Blog "${d.item?.title?.en || payload.title.en}" saved as ${desiredStatus.toUpperCase()}.`,
      });
      await loadData();
      setActiveTab("all");
      router.replace("/admin/blogs");
    } catch {
      setFeedback({ type: "err", text: "Network error while saving blog." });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (blog: BlogItem, patch: Record<string, unknown>) => {
    setFeedback(null);
    const res = await fetch(`/api/admin/blogs/${blog._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const d = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: d.error || "Action failed." });
      return;
    }
    setFeedback({ type: "ok", text: `Updated "${blog.title.en}".` });
    await loadData();
  };

  const handleDeleteBlog = async (blog: BlogItem) => {
    if (!window.confirm(`Delete blog "${blog.title.en}" permanently? This cannot be undone.`)) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/blogs/${blog._id}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: d.error || "Unable to delete blog." });
      return;
    }
    setFeedback({ type: "ok", text: `Deleted blog "${blog.title.en}".` });
    await loadData();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    setFeedback(null);
    try {
      const payload = {
        name: { en: catForm.nameEn.trim(), bn: catForm.nameBn.trim() },
        slug: (catForm.slug || slugify(catForm.nameEn)).trim(),
        description: { en: catForm.descEn.trim(), bn: catForm.descBn.trim() },
        displayOrder: Number(catForm.displayOrder || 0),
        isActive: catForm.isActive,
      };
      const res = await fetch(
        catEditingId ? `/api/admin/blog-categories/${catEditingId}` : "/api/admin/blog-categories",
        {
          method: catEditingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const d = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: d.error || "Unable to save category." });
        return;
      }
      setCatEditingId(null);
      setCatForm({ nameEn: "", nameBn: "", slug: "", descEn: "", descBn: "", displayOrder: "0", isActive: true });
      setFeedback({ type: "ok", text: `Saved category "${d.item?.name?.en}".` });
      await loadData();
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: BlogCategoryItem) => {
    if (!window.confirm(`Delete category "${cat.name.en}"?`)) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/blog-categories/${cat._id}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: d.error || "Unable to delete category." });
      return;
    }
    setFeedback({ type: "ok", text: `Deleted category "${cat.name.en}".` });
    await loadData();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <BookOpen className="h-4 w-4" />
            <span>Dynamic Editorial &amp; SEO CMS</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-[#08254A]">Blog Management</h1>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Publish bilingual English &amp; Bangla travel guides, manage categories, feature highlights, and optimize search metadata.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/en/blog"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View Public Blog</span>
          </Link>
          {canCreate && (
            <Button onClick={openNewEditor} data-testid="add-new-blog-btn">
              <Plus className="h-4 w-4" />
              <span>Add New Blog</span>
            </Button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs font-bold uppercase text-[#64748B]">Total Articles</div>
          <div className="mt-1 text-2xl font-extrabold text-[#08254A]">{blogs.length}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-bold uppercase text-[#10B981]">Published</div>
          <div className="mt-1 text-2xl font-extrabold text-[#10B981]">{summary.publishedCount}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-bold uppercase text-[#F59E0B]">Drafts</div>
          <div className="mt-1 text-2xl font-extrabold text-[#F59E0B]">{summary.draftCount}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-bold uppercase text-[#2563EB]">Categories</div>
          <div className="mt-1 text-2xl font-extrabold text-[#2563EB]">{categories.length}</div>
        </Card>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
        <button
          type="button"
          onClick={() => {
            setActiveTab("all");
            router.replace("/admin/blogs");
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
            activeTab === "all"
              ? "bg-[#2563EB] text-white"
              : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#EFF6FF]"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>All Blogs</span>
        </button>
        {(canCreate || canEdit) && (
          <button
            type="button"
            onClick={() => {
              if (activeTab !== "editor") openNewEditor();
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              activeTab === "editor"
                ? "bg-[#2563EB] text-white"
                : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#EFF6FF]"
            }`}
          >
            <FileEdit className="h-4 w-4" />
            <span>{editingId ? "Edit Blog" : "Add New Blog"}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setActiveTab("categories");
            router.replace("/admin/blogs?tab=categories");
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
            activeTab === "categories"
              ? "bg-[#2563EB] text-white"
              : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#EFF6FF]"
          }`}
        >
          <FolderKanban className="h-4 w-4" />
          <span>Blog Categories</span>
        </button>
      </div>

      {/* Status Alert */}
      {feedback && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* TAB 1 — ALL BLOGS LISTING */}
      {activeTab === "all" && (
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search title, slug, tag, author..."
                className="pl-9"
              />
            </div>

            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-auto min-w-[160px]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.slug}>
                  {c.name.en}
                </option>
              ))}
            </Select>

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
              className="w-auto min-w-[140px]"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published Only</option>
              <option value="draft">Drafts Only</option>
            </Select>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-bold text-[#0F172A]">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-[#2563EB]"
              />
              <span>Featured Only</span>
            </label>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#64748B]">Loading blogs...</div>
          ) : blogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] py-12 text-center">
              <p className="text-sm font-semibold text-[#64748B]">No matching blogs found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-bold uppercase text-[#64748B]">
                    <th className="py-3 pr-3">Article</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Featured</th>
                    <th className="px-3 py-3">Publish Date</th>
                    <th className="py-3 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {blogs.map((b) => (
                    <tr key={b._id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E2E8F0] bg-slate-100">
                            <Image
                              src={b.featuredImage || "/images/demo/hero-tours.webp"}
                              alt={b.title.en}
                              fill
                              sizes="64px"
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="line-clamp-1 font-bold text-[#08254A]">{b.title.en}</div>
                            <div className="line-clamp-1 text-xs text-[#64748B]">
                              /{b.slug} • {b.authorName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <Badge variant="blue">{b.categoryName?.en || b.categorySlug}</Badge>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          disabled={!canPublish}
                          onClick={() =>
                            handleQuickPatch(b, {
                              status: b.status === "published" ? "draft" : "published",
                            })
                          }
                          title={canPublish ? "Click to toggle Publish / Draft" : "Publish permission required"}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                            b.status === "published"
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                          }`}
                        >
                          <Globe className="h-3 w-3" />
                          <span>{b.status === "published" ? "Published" : "Draft"}</span>
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => handleQuickPatch(b, { isFeatured: !b.isFeatured })}
                          title="Toggle Featured Highlight"
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                            b.isFeatured ? "bg-[#EFF6FF] text-[#0057D9]" : "text-[#94A3B8] hover:text-[#0F172A]"
                          }`}
                        >
                          <Star className={`h-3.5 w-3.5 ${b.isFeatured ? "fill-[#0057D9]" : ""}`} />
                          <span>{b.isFeatured ? "Featured" : "Normal"}</span>
                        </button>
                      </td>
                      <td className="px-3 py-3 text-xs text-[#64748B]">
                        {b.publishedAt ? new Date(b.publishedAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="py-3 pl-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewBlog({
                                titleEn: b.title.en,
                                titleBn: b.title.bn || b.title.en,
                                featuredImage: b.featuredImage,
                                authorName: b.authorName,
                                categorySlug: b.categoryName?.en || b.categorySlug,
                                status: b.status,
                                contentEn: b.contentHtml?.en || "",
                                contentBn: b.contentHtml?.bn || b.contentHtml?.en || "",
                              });
                              setPreviewLang("en");
                            }}
                            title="Preview Article"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          {b.status === "published" && (
                            <Link
                              href={`/en/blog/${b.slug}`}
                              target="_blank"
                              title="Open Live Article"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => openEditBlog(b._id)}
                              title="Edit Blog"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0057D9] hover:bg-[#EFF6FF]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteBlog(b)}
                              title="Delete Blog"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* TAB 2 — BLOG EDITOR */}
      {activeTab === "editor" && (
        <Card className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <h2 className="text-lg font-extrabold text-[#08254A]">
              {editingId ? "Edit Blog Article" : "Create New Blog Article"}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPreviewBlog({
                    titleEn: form.titleEn || "Untitled Preview",
                    titleBn: form.titleBn || form.titleEn || "শিরোনাম প্রিভিউ",
                    featuredImage: form.featuredImage,
                    authorName: form.authorName,
                    categorySlug: form.categorySlug,
                    status: form.status,
                    contentEn: form.contentEn,
                    contentBn: form.contentBn || form.contentEn,
                  });
                  setPreviewLang("en");
                }}
              >
                <Eye className="h-4 w-4" />
                <span>Preview</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => handleSaveBlog("draft")}
              >
                <span>{saving ? "Saving..." : "Save as Draft"}</span>
              </Button>
              {canPublish && (
                <Button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveBlog("published")}
                >
                  <span>{saving ? "Publishing..." : "Publish Blog"}</span>
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Editorial Column */}
            <div className="space-y-5 lg:col-span-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="blog-title-en">English Title *</Label>
                  <Input
                    id="blog-title-en"
                    value={form.titleEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        titleEn: val,
                        slug: !slugTouched && !editingId ? slugify(val) : prev.slug,
                      }));
                    }}
                    placeholder="e.g. Complete Hajj Preparation Guide"
                  />
                </div>
                <div>
                  <Label htmlFor="blog-title-bn">Bangla Title</Label>
                  <Input
                    id="blog-title-bn"
                    value={form.titleBn}
                    onChange={(e) => setForm((prev) => ({ ...prev, titleBn: e.target.value }))}
                    placeholder="বাংলা শিরোনাম"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="blog-short-en">English Short Description</Label>
                  <Textarea
                    id="blog-short-en"
                    rows={3}
                    value={form.shortDescEn}
                    onChange={(e) => setForm((prev) => ({ ...prev, shortDescEn: e.target.value }))}
                    placeholder="Concise summary displayed on the blog listing card..."
                  />
                </div>
                <div>
                  <Label htmlFor="blog-short-bn">Bangla Short Description</Label>
                  <Textarea
                    id="blog-short-bn"
                    rows={3}
                    value={form.shortDescBn}
                    onChange={(e) => setForm((prev) => ({ ...prev, shortDescBn: e.target.value }))}
                    placeholder="সংক্ষিপ্ত বিবরণ..."
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="blog-content-en">English Full Content</Label>
                <RichTextEditor
                  id="blog-content-en"
                  value={form.contentEn}
                  onChange={(html) => setForm((prev) => ({ ...prev, contentEn: html }))}
                  placeholder="Write rich article content with headings, lists, images, links, tables, and quotes..."
                />
              </div>

              <div>
                <Label htmlFor="blog-content-bn">Bangla Full Content</Label>
                <RichTextEditor
                  id="blog-content-bn"
                  value={form.contentBn}
                  onChange={(html) => setForm((prev) => ({ ...prev, contentBn: html }))}
                  placeholder="বাংলায় সম্পূর্ণ আর্টিকেল লিখুন..."
                />
              </div>
            </div>

            {/* Settings, Media & SEO Column */}
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
                  Publishing &amp; Organization
                </h3>

                <div>
                  <Label htmlFor="blog-slug">Unique URL Slug *</Label>
                  <Input
                    id="blog-slug"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                    }}
                    placeholder="unique-article-slug"
                  />
                </div>

                <div>
                  <Label htmlFor="blog-category">Blog Category *</Label>
                  <Select
                    id="blog-category"
                    value={form.categorySlug}
                    onChange={(e) => setForm((prev) => ({ ...prev, categorySlug: e.target.value }))}
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c.slug}>
                        {c.name.en}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label htmlFor="blog-status">Status</Label>
                  <Select
                    id="blog-status"
                    value={form.status}
                    disabled={!canPublish}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value as "draft" | "published" }))
                    }
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="blog-date">Publishing Date</Label>
                  <Input
                    id="blog-date"
                    type="date"
                    value={form.publishedAt}
                    onChange={(e) => setForm((prev) => ({ ...prev, publishedAt: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="blog-author">Author Name</Label>
                  <Input
                    id="blog-author"
                    value={form.authorName}
                    onChange={(e) => setForm((prev) => ({ ...prev, authorName: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="blog-tags">Tags (comma separated)</Label>
                  <Input
                    id="blog-tags"
                    value={form.tagsText}
                    onChange={(e) => setForm((prev) => ({ ...prev, tagsText: e.target.value }))}
                    placeholder="Hajj, Visa, Travel Checklist"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm font-bold text-[#08254A]">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#2563EB]"
                  />
                  <span>Mark as Featured Blog</span>
                </label>
              </div>

              {/* Featured Image Upload / Picker */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
                  Featured Image
                </h3>
                <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                  <Image
                    src={form.featuredImage || "/images/demo/hero-tours.webp"}
                    alt={form.imageAltEn || "Featured preview"}
                    fill
                    sizes="320px"
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <Input
                  value={form.featuredImage}
                  onChange={(e) => setForm((prev) => ({ ...prev, featuredImage: e.target.value }))}
                  placeholder="/images/..."
                />
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-bold text-[#0057D9] hover:bg-[#EFF6FF]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingField === "featuredImage" ? "Uploading..." : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadImage(f, "featuredImage");
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerTarget("featuredImage")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:bg-[#EFF6FF]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Media Library</span>
                  </button>
                </div>
                <div className="grid gap-2">
                  <div>
                    <Label>Image Alt Text (EN)</Label>
                    <Input
                      value={form.imageAltEn}
                      onChange={(e) => setForm((prev) => ({ ...prev, imageAltEn: e.target.value }))}
                      placeholder="Descriptive alt text in English"
                    />
                  </div>
                  <div>
                    <Label>Image Alt Text (BN)</Label>
                    <Input
                      value={form.imageAltBn}
                      onChange={(e) => setForm((prev) => ({ ...prev, imageAltBn: e.target.value }))}
                      placeholder="বাংলা ছবির বর্ণনা"
                    />
                  </div>
                </div>
              </div>

              {/* SEO Metadata Box */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#08254A]">
                  SEO &amp; Open Graph Metadata
                </h3>
                <div>
                  <Label>SEO Meta Title (EN)</Label>
                  <Input
                    value={form.seoTitleEn}
                    onChange={(e) => setForm((prev) => ({ ...prev, seoTitleEn: e.target.value }))}
                    placeholder="Defaults to English Title"
                  />
                </div>
                <div>
                  <Label>SEO Meta Title (BN)</Label>
                  <Input
                    value={form.seoTitleBn}
                    onChange={(e) => setForm((prev) => ({ ...prev, seoTitleBn: e.target.value }))}
                    placeholder="Defaults to Bangla Title"
                  />
                </div>
                <div>
                  <Label>SEO Meta Description (EN)</Label>
                  <Textarea
                    rows={2}
                    value={form.seoDescEn}
                    onChange={(e) => setForm((prev) => ({ ...prev, seoDescEn: e.target.value }))}
                    placeholder="Defaults to English Short Description"
                  />
                </div>
                <div>
                  <Label>SEO Meta Description (BN)</Label>
                  <Textarea
                    rows={2}
                    value={form.seoDescBn}
                    onChange={(e) => setForm((prev) => ({ ...prev, seoDescBn: e.target.value }))}
                    placeholder="Defaults to Bangla Short Description"
                  />
                </div>
                <div>
                  <Label>Open Graph Image URL</Label>
                  <div className="flex gap-2">
                    <Input
                      value={form.ogImage}
                      onChange={(e) => setForm((prev) => ({ ...prev, ogImage: e.target.value }))}
                      placeholder="Defaults to Featured Image"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget("ogImage")}
                      className="shrink-0 rounded-xl border border-[#E2E8F0] bg-white px-2.5 text-xs font-bold hover:bg-[#EFF6FF]"
                    >
                      Pick
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* TAB 3 — BLOG CATEGORIES */}
      {activeTab === "categories" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <h2 className="mb-4 text-lg font-extrabold text-[#08254A]">Blog Categories</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-bold uppercase text-[#64748B]">
                    <th className="py-2.5">Order</th>
                    <th className="py-2.5">Category Name</th>
                    <th className="py-2.5">Slug</th>
                    <th className="py-2.5">Blogs</th>
                    <th className="py-2.5">Active</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {categories.map((cat) => (
                    <tr key={cat._id}>
                      <td className="py-2.5 font-semibold text-[#64748B]">{cat.displayOrder}</td>
                      <td className="py-2.5">
                        <div className="font-bold text-[#08254A]">{cat.name.en}</div>
                        {cat.name.bn && <div className="text-xs text-[#64748B]">{cat.name.bn}</div>}
                      </td>
                      <td className="py-2.5 font-mono text-xs text-[#64748B]">{cat.slug}</td>
                      <td className="py-2.5">
                        <Badge variant="blue">{cat.blogCount ?? 0}</Badge>
                      </td>
                      <td className="py-2.5">
                        <Badge variant={cat.isActive ? "success" : "warning"}>
                          {cat.isActive ? "Active" : "Hidden"}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                setCatEditingId(cat._id);
                                setCatForm({
                                  nameEn: cat.name.en,
                                  nameBn: cat.name.bn || "",
                                  slug: cat.slug,
                                  descEn: cat.description?.en || "",
                                  descBn: cat.description?.bn || "",
                                  displayOrder: String(cat.displayOrder || 0),
                                  isActive: cat.isActive,
                                });
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0057D9] hover:bg-[#EFF6FF]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {(canCreate || canEdit) && (
            <Card className="p-5">
              <h3 className="mb-3 text-base font-extrabold text-[#08254A]">
                {catEditingId ? "Edit Category" : "Add Blog Category"}
              </h3>
              <form onSubmit={handleSaveCategory} className="space-y-3">
                <div>
                  <Label>Name (English) *</Label>
                  <Input
                    required
                    value={catForm.nameEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCatForm((p) => ({
                        ...p,
                        nameEn: val,
                        slug: catEditingId ? p.slug : slugify(val),
                      }));
                    }}
                  />
                </div>
                <div>
                  <Label>Name (Bangla)</Label>
                  <Input
                    value={catForm.nameBn}
                    onChange={(e) => setCatForm((p) => ({ ...p, nameBn: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Slug *</Label>
                  <Input
                    required
                    value={catForm.slug}
                    onChange={(e) => setCatForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                  />
                </div>
                <div>
                  <Label>Description (English)</Label>
                  <Textarea
                    rows={2}
                    value={catForm.descEn}
                    onChange={(e) => setCatForm((p) => ({ ...p, descEn: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Display Order</Label>
                  <Input
                    type="number"
                    value={catForm.displayOrder}
                    onChange={(e) => setCatForm((p) => ({ ...p, displayOrder: e.target.value }))}
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={catForm.isActive}
                    onChange={(e) => setCatForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#2563EB]"
                  />
                  <span>Active Category</span>
                </label>
                <div className="flex gap-2 pt-2">
                  <Button type="submit" disabled={savingCat} className="flex-1">
                    {savingCat ? "Saving..." : catEditingId ? "Update Category" : "Create Category"}
                  </Button>
                  {catEditingId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setCatEditingId(null);
                        setCatForm({ nameEn: "", nameBn: "", slug: "", descEn: "", descBn: "", displayOrder: "0", isActive: true });
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </Card>
          )}
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewBlog && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[85] flex items-center justify-center bg-[#062B5B]/60 p-4">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <div className="flex items-center gap-2">
                <Badge variant={previewBlog.status === "published" ? "success" : "warning"}>
                  Preview ({previewBlog.status})
                </Badge>
                <div className="inline-flex rounded-lg border border-[#E2E8F0] p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewLang("en")}
                    className={`rounded-md px-2.5 py-1 ${previewLang === "en" ? "bg-[#0057D9] text-white" : "text-[#64748B]"}`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewLang("bn")}
                    className={`rounded-md px-2.5 py-1 ${previewLang === "bn" ? "bg-[#0057D9] text-white" : "text-[#64748B]"}`}
                  >
                    বাংলা
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewBlog(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6">
              <div className="text-xs font-bold uppercase text-[#0057D9]">{previewBlog.categorySlug}</div>
              <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B]">
                {previewLang === "bn" ? previewBlog.titleBn : previewBlog.titleEn}
              </h2>
              <div className="mt-1 text-xs text-[#64748B]">By {previewBlog.authorName}</div>
              <div className="relative mt-4 h-64 w-full overflow-hidden rounded-2xl border border-[#E2E8F0]">
                <Image
                  src={previewBlog.featuredImage || "/images/demo/hero-tours.webp"}
                  alt={previewBlog.titleEn}
                  fill
                  sizes="800px"
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div
                className="blog-prose mt-6"
                dangerouslySetInnerHTML={{
                  __html: previewLang === "bn" ? previewBlog.contentBn : previewBlog.contentEn,
                }}
              />
            </div>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (!pickerTarget) return;
          setForm((prev) => ({
            ...prev,
            [pickerTarget]: url,
            ...(pickerTarget === "featuredImage" && !prev.ogImage ? { ogImage: url } : {}),
          }));
        }}
      />
    </div>
  );
}
