"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Check,
  AlertCircle,
  Eye,
  Save,
  Send,
  Plus,
  Trash2,
  Monitor,
  Smartphone,
  Image as ImageIcon,
  Layers,
} from "lucide-react";
import { Badge, Button, Input, Select, Textarea } from "@/components/ui/primitives";
import { MediaPickerModal } from "./MediaPickerModal";
import { ResourceCrudManager } from "./ResourceCrudManager";
import { MODULE_SCHEMAS } from "@/lib/admin-module-schemas";

interface LocalizedVal {
  en: string;
  bn: string;
}

interface PageSectionItem {
  sectionKey: string;
  heading: LocalizedVal;
  subtitle: LocalizedVal;
  bodyHtml: LocalizedVal;
  imageUrl: string;
  imageCaption: LocalizedVal;
  imageAlt: LocalizedVal;
  backgroundImageUrl: string;
  displayOrder: number;
  isVisible: boolean;
  ctaLabel: LocalizedVal;
  ctaUrl: string;
}

interface PageConfigDTO {
  _id: string;
  pageKey: string;
  routePath: string;
  title: LocalizedVal;
  heading: LocalizedVal;
  subtitle: LocalizedVal;
  description: LocalizedVal;
  status: "draft" | "published";
  isPublished: boolean;
  hasUnpublishedChanges: boolean;
  hero: {
    desktopImage: string;
    mobileImage: string;
    focalPosition: "center" | "top" | "bottom" | "left" | "right";
    overlayColor: string;
    overlayOpacity: number;
    badgeText: LocalizedVal;
    heading: LocalizedVal;
    description: LocalizedVal;
    primaryCtaLabel: LocalizedVal;
    primaryCtaUrl: string;
    secondaryCtaLabel: LocalizedVal;
    secondaryCtaUrl: string;
  };
  searchConfig: {
    enabled: boolean;
    serviceKey: "hajj" | "umrah" | "visa" | "air-tickets" | "tours" | "medical";
    searchButtonLabel: LocalizedVal;
    supportedFilters: string[];
  };
  sections: PageSectionItem[];
  seo: {
    metaTitle: LocalizedVal;
    metaDescription: LocalizedVal;
    canonicalPath: string;
    ogImage: string;
    ogAlt: LocalizedVal;
  };
}

export function PageManagerEditor() {
  const [pages, setPages] = useState<PageConfigDTO[]>([]);
  const [selectedKey, setSelectedKey] = useState("home");
  const [activeDoc, setActiveDoc] = useState<PageConfigDTO | null>(null);
  const [langTab, setLangTab] = useState<"en" | "bn">("en");
  const [sectionTab, setSectionTab] = useState<"general" | "hero" | "search" | "sections" | "seo" | "highlights">("hero");
  const [previewMode, setPreviewMode] = useState<"none" | "desktop" | "mobile">("none");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<string | null>(null);

  const loadPages = async () => {
    const res = await fetch("/api/admin/page-configs");
    const data = await res.json();
    if (res.ok) {
      const list = (data.items || []) as PageConfigDTO[];
      setPages(list);
      const found = list.find((p) => p.pageKey === selectedKey) || list[0] || null;
      if (found) setActiveDoc(structuredClone(found));
    }
  };

  useEffect(() => {
    loadPages().catch(() => setErr("Failed to load page configurations."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const handleSelectPage = (pageKey: string) => {
    if (dirty && !window.confirm("You have unsaved changes. Discard and switch page?")) return;
    setSelectedKey(pageKey);
    const found = pages.find((p) => p.pageKey === pageKey);
    if (found) setActiveDoc(structuredClone(found));
    setDirty(false);
    setMsg(null);
    setErr(null);
  };

  const updateDoc = (updater: (doc: PageConfigDTO) => PageConfigDTO) => {
    if (!activeDoc) return;
    setActiveDoc(updater(activeDoc));
    setDirty(true);
  };

  const savePage = async (mode: "draft" | "publish") => {
    if (!activeDoc) return;
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/page-configs/${activeDoc.pageKey}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...activeDoc, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Save failed");
      } else {
        setDirty(false);
        setMsg(
          mode === "publish"
            ? `Published "${activeDoc.pageKey}" live to public website!`
            : `Saved draft for "${activeDoc.pageKey}".`
        );
        await loadPages();
      }
    } catch {
      setErr("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  if (!activeDoc) {
    return <div className="py-10 text-center text-sm text-[#64748B]">Loading Page Management Editor...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[#062B5B]">Page Management &amp; Visual Editor</h1>
            {dirty && <Badge variant="warning">Unsaved Changes</Badge>}
            {activeDoc.hasUnpublishedChanges && <Badge variant="blue">Draft Pending</Badge>}
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Edit any public page&apos;s hero photography, focal position, overlay, search settings, sections, and bilingual SEO.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewMode((m) => (m === "desktop" ? "none" : "desktop"))}
          >
            <Monitor className="h-4 w-4" />
            <span>Desktop Preview</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewMode((m) => (m === "mobile" ? "none" : "mobile"))}
          >
            <Smartphone className="h-4 w-4" />
            <span>Mobile Preview</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={saving}
            onClick={() => savePage("draft")}
          >
            <Save className="h-4 w-4" />
            <span>Save Draft</span>
          </Button>
          <Button
            size="sm"
            disabled={saving}
            onClick={() => savePage("publish")}
            data-testid="admin-page-publish"
          >
            <Send className="h-4 w-4" />
            <span>{saving ? "Publishing..." : "Publish Live"}</span>
          </Button>
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>{err}</span>
        </div>
      )}

      {/* Select Page + Language Switcher */}
      <div className="grid gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-3 sm:items-center">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold uppercase text-[#64748B]">Select Public Page</label>
          <Select
            value={activeDoc.pageKey}
            onChange={(e) => handleSelectPage(e.target.value)}
            data-testid="admin-select-page"
          >
            {pages.map((p) => (
              <option key={p.pageKey} value={p.pageKey}>
                {p.title.en} ({p.routePath})
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#64748B]">Editing Language</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${
                langTab === "en" ? "bg-[#0057D9] text-white" : "bg-[#EFF6FF] text-[#062B5B]"
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => setLangTab("bn")}
              className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${
                langTab === "bn" ? "bg-[#0057D9] text-white" : "bg-[#EFF6FF] text-[#062B5B]"
              }`}
            >
              বাংলা (BN)
            </button>
          </div>
        </div>
      </div>

      {/* Live Visual Preview */}
      {previewMode !== "none" && (
        <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#062B5B]">
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-[#0057D9]" />
              {previewMode === "desktop" ? "Desktop Hero Preview" : "Mobile (375px) Hero Preview"}
            </span>
            <span>Language: {langTab.toUpperCase()}</span>
          </div>
          <div
            className={`relative mx-auto overflow-hidden rounded-2xl bg-[#062B5B] text-white shadow-lg ${
              previewMode === "mobile" ? "max-w-[375px] py-12 px-4" : "w-full py-16 px-8"
            }`}
          >
            {activeDoc.hero.desktopImage && (
              <Image
                src={
                  previewMode === "mobile" && activeDoc.hero.mobileImage
                    ? activeDoc.hero.mobileImage
                    : activeDoc.hero.desktopImage
                }
                alt="Hero Preview"
                fill
                unoptimized
                style={{ objectPosition: activeDoc.hero.focalPosition || "center" }}
                className="object-cover"
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: activeDoc.hero.overlayColor || "#062B5B",
                opacity: activeDoc.hero.overlayOpacity ?? 0.56,
              }}
            />
            <div className="relative z-10 mx-auto max-w-2xl text-center space-y-3">
              {activeDoc.hero.badgeText?.[langTab] && (
                <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase">
                  {activeDoc.hero.badgeText[langTab]}
                </span>
              )}
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                {activeDoc.hero.heading?.[langTab] || activeDoc.heading?.[langTab]}
              </h2>
              <p className="text-xs text-blue-100 sm:text-sm">
                {activeDoc.hero.description?.[langTab] || activeDoc.description?.[langTab]}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Editor Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "hero", label: "Hero Settings" },
          { key: "general", label: "General Settings" },
          { key: "search", label: "Search Settings" },
          { key: "sections", label: `Sections (${activeDoc.sections.length})` },
          { key: "seo", label: "SEO Settings" },
          { key: "highlights", label: "Shared Trust Highlights" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSectionTab(t.key as typeof sectionTab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              sectionTab === t.key
                ? "bg-[#0057D9] text-white"
                : "border border-[#E2E8F0] bg-white text-[#062B5B] hover:bg-[#EFF6FF]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: HERO SETTINGS */}
      {sectionTab === "hero" && (
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Desktop Hero Image</label>
              <div className="flex gap-2">
                <Input
                  value={activeDoc.hero.desktopImage}
                  onChange={(e) =>
                    updateDoc((d) => ({ ...d, hero: { ...d.hero, desktopImage: e.target.value } }))
                  }
                />
                <Button type="button" variant="secondary" onClick={() => setPickerTarget("hero.desktopImage")}>
                  <ImageIcon className="h-4 w-4" />
                  <span>Library</span>
                </Button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Mobile Hero Image</label>
              <div className="flex gap-2">
                <Input
                  value={activeDoc.hero.mobileImage}
                  onChange={(e) =>
                    updateDoc((d) => ({ ...d, hero: { ...d.hero, mobileImage: e.target.value } }))
                  }
                />
                <Button type="button" variant="secondary" onClick={() => setPickerTarget("hero.mobileImage")}>
                  <ImageIcon className="h-4 w-4" />
                  <span>Library</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Image Focal Position</label>
              <Select
                value={activeDoc.hero.focalPosition || "center"}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    hero: { ...d.hero, focalPosition: e.target.value as PageConfigDTO["hero"]["focalPosition"] },
                  }))
                }
              >
                <option value="center">Center</option>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Overlay Color (Hex)</label>
              <Input
                value={activeDoc.hero.overlayColor || "#062B5B"}
                onChange={(e) =>
                  updateDoc((d) => ({ ...d, hero: { ...d.hero, overlayColor: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Overlay Opacity ({activeDoc.hero.overlayOpacity ?? 0.56})
              </label>
              <input
                type="range"
                min={0.1}
                max={0.85}
                step={0.05}
                value={activeDoc.hero.overlayOpacity ?? 0.56}
                onChange={(e) =>
                  updateDoc((d) => ({ ...d, hero: { ...d.hero, overlayOpacity: Number(e.target.value) } }))
                }
                className="mt-2 w-full accent-[#0057D9]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Badge Text ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.hero.badgeText?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    hero: { ...d.hero, badgeText: { ...d.hero.badgeText, [langTab]: e.target.value } },
                  }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Hero Heading ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.hero.heading?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    hero: { ...d.hero, heading: { ...d.hero.heading, [langTab]: e.target.value } },
                  }))
                }
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Hero Description ({langTab.toUpperCase()})</label>
            <Textarea
              rows={2}
              value={activeDoc.hero.description?.[langTab] || ""}
              onChange={(e) =>
                updateDoc((d) => ({
                  ...d,
                  hero: { ...d.hero, description: { ...d.hero.description, [langTab]: e.target.value } },
                }))
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Primary Button Label ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.hero.primaryCtaLabel?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    hero: {
                      ...d.hero,
                      primaryCtaLabel: { ...d.hero.primaryCtaLabel, [langTab]: e.target.value },
                    },
                  }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Primary Button Destination</label>
              <Input
                value={activeDoc.hero.primaryCtaUrl || ""}
                onChange={(e) =>
                  updateDoc((d) => ({ ...d, hero: { ...d.hero, primaryCtaUrl: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Secondary Button Label ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.hero.secondaryCtaLabel?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    hero: {
                      ...d.hero,
                      secondaryCtaLabel: { ...d.hero.secondaryCtaLabel, [langTab]: e.target.value },
                    },
                  }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Secondary Button Destination (or &apos;whatsapp&apos;)</label>
              <Input
                value={activeDoc.hero.secondaryCtaUrl || ""}
                onChange={(e) =>
                  updateDoc((d) => ({ ...d, hero: { ...d.hero, secondaryCtaUrl: e.target.value } }))
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB: GENERAL SETTINGS */}
      {sectionTab === "general" && (
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Page Title ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.title?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({ ...d, title: { ...d.title, [langTab]: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Page Heading ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.heading?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({ ...d, heading: { ...d.heading, [langTab]: e.target.value } }))
                }
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Subtitle ({langTab.toUpperCase()})</label>
            <Input
              value={activeDoc.subtitle?.[langTab] || ""}
              onChange={(e) =>
                updateDoc((d) => ({ ...d, subtitle: { ...d.subtitle, [langTab]: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Description ({langTab.toUpperCase()})</label>
            <Textarea
              rows={3}
              value={activeDoc.description?.[langTab] || ""}
              onChange={(e) =>
                updateDoc((d) => ({ ...d, description: { ...d.description, [langTab]: e.target.value } }))
              }
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={activeDoc.isPublished}
              onChange={(e) => updateDoc((d) => ({ ...d, isPublished: e.target.checked }))}
              className="h-4 w-4 accent-[#0057D9]"
            />
            <span>Page Published</span>
          </label>
        </div>
      )}

      {/* TAB: SEARCH SETTINGS */}
      {sectionTab === "search" && (
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <label className="flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={activeDoc.searchConfig?.enabled ?? true}
              onChange={(e) =>
                updateDoc((d) => ({
                  ...d,
                  searchConfig: { ...d.searchConfig, enabled: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-[#0057D9]"
            />
            <span>Enable Floating Service Search Bar on this Page</span>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Default Service Context</label>
              <Select
                value={activeDoc.searchConfig?.serviceKey || "hajj"}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    searchConfig: {
                      ...d.searchConfig,
                      serviceKey: e.target.value as PageConfigDTO["searchConfig"]["serviceKey"],
                    },
                  }))
                }
              >
                <option value="hajj">Hajj</option>
                <option value="umrah">Umrah</option>
                <option value="visa">Visa &amp; Jobs</option>
                <option value="air-tickets">Air Ticket</option>
                <option value="tours">Tour Package</option>
                <option value="medical">Medical Support</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Search Button Label ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.searchConfig?.searchButtonLabel?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    searchConfig: {
                      ...d.searchConfig,
                      searchButtonLabel: { ...d.searchConfig.searchButtonLabel, [langTab]: e.target.value },
                    },
                  }))
                }
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Supported Filter Keys (comma separated)</label>
            <Input
              value={(activeDoc.searchConfig?.supportedFilters || []).join(", ")}
              onChange={(e) =>
                updateDoc((d) => ({
                  ...d,
                  searchConfig: {
                    ...d.searchConfig,
                    supportedFilters: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                }))
              }
            />
          </div>
        </div>
      )}

      {/* TAB: SECTIONS */}
      {sectionTab === "sections" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() =>
                updateDoc((d) => ({
                  ...d,
                  sections: [
                    ...d.sections,
                    {
                      sectionKey: `section-${d.sections.length + 1}`,
                      heading: { en: "New Section Heading", bn: "নতুন সেকশন শিরোনাম" },
                      subtitle: { en: "", bn: "" },
                      bodyHtml: { en: "", bn: "" },
                      imageUrl: "",
                      imageCaption: { en: "", bn: "" },
                      imageAlt: { en: "", bn: "" },
                      backgroundImageUrl: "",
                      displayOrder: d.sections.length + 1,
                      isVisible: true,
                      ctaLabel: { en: "", bn: "" },
                      ctaUrl: "",
                    },
                  ],
                }))
              }
            >
              <Plus className="h-4 w-4" />
              <span>Add Custom Section</span>
            </Button>
          </div>

          {activeDoc.sections.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-xs text-[#64748B]">
              <Layers className="mx-auto mb-2 h-6 w-6 text-[#0057D9]" />
              No custom extra sections added for this page yet. Core business packages/jobs/fares are managed in their dedicated modules.
            </div>
          ) : (
            activeDoc.sections.map((sec, idx) => (
              <div key={idx} className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center justify-between">
                  <Badge variant="blue">{sec.sectionKey}</Badge>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={sec.isVisible}
                        onChange={(e) =>
                          updateDoc((d) => ({
                            ...d,
                            sections: d.sections.map((s, i) => (i === idx ? { ...s, isVisible: e.target.checked } : s)),
                          }))
                        }
                      />
                      <span>Visible</span>
                    </label>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() =>
                        updateDoc((d) => ({
                          ...d,
                          sections: d.sections.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    value={sec.heading?.[langTab] || ""}
                    placeholder={`Heading (${langTab.toUpperCase()})`}
                    onChange={(e) =>
                      updateDoc((d) => ({
                        ...d,
                        sections: d.sections.map((s, i) =>
                          i === idx ? { ...s, heading: { ...s.heading, [langTab]: e.target.value } } : s
                        ),
                      }))
                    }
                  />
                  <div className="flex gap-2">
                    <Input
                      value={sec.imageUrl}
                      placeholder="Section Image URL"
                      onChange={(e) =>
                        updateDoc((d) => ({
                          ...d,
                          sections: d.sections.map((s, i) => (i === idx ? { ...s, imageUrl: e.target.value } : s)),
                        }))
                      }
                    />
                    <Button type="button" variant="secondary" onClick={() => setPickerTarget(`section.${idx}.imageUrl`)}>
                      <ImageIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  rows={2}
                  value={sec.bodyHtml?.[langTab] || ""}
                  placeholder={`Body content (${langTab.toUpperCase()})`}
                  onChange={(e) =>
                    updateDoc((d) => ({
                      ...d,
                      sections: d.sections.map((s, i) =>
                        i === idx ? { ...s, bodyHtml: { ...s.bodyHtml, [langTab]: e.target.value } } : s
                      ),
                    }))
                  }
                />
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: SEO SETTINGS */}
      {sectionTab === "seo" && (
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Meta Title ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.seo?.metaTitle?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    seo: { ...d.seo, metaTitle: { ...d.seo.metaTitle, [langTab]: e.target.value } },
                  }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Canonical Path</label>
              <Input
                value={activeDoc.seo?.canonicalPath || ""}
                onChange={(e) => updateDoc((d) => ({ ...d, seo: { ...d.seo, canonicalPath: e.target.value } }))}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Meta Description ({langTab.toUpperCase()})</label>
            <Textarea
              rows={2}
              value={activeDoc.seo?.metaDescription?.[langTab] || ""}
              onChange={(e) =>
                updateDoc((d) => ({
                  ...d,
                  seo: { ...d.seo, metaDescription: { ...d.seo.metaDescription, [langTab]: e.target.value } },
                }))
              }
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Social OG Image</label>
              <div className="flex gap-2">
                <Input
                  value={activeDoc.seo?.ogImage || ""}
                  onChange={(e) => updateDoc((d) => ({ ...d, seo: { ...d.seo, ogImage: e.target.value } }))}
                />
                <Button type="button" variant="secondary" onClick={() => setPickerTarget("seo.ogImage")}>
                  <ImageIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">OG Image Alt Text ({langTab.toUpperCase()})</label>
              <Input
                value={activeDoc.seo?.ogAlt?.[langTab] || ""}
                onChange={(e) =>
                  updateDoc((d) => ({
                    ...d,
                    seo: { ...d.seo, ogAlt: { ...d.seo.ogAlt, [langTab]: e.target.value } },
                  }))
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB: LEGACY PAGECONTENT TRUST HIGHLIGHTS */}
      {sectionTab === "highlights" && MODULE_SCHEMAS["page-content"] && (
        <ResourceCrudManager schema={MODULE_SCHEMAS["page-content"]} />
      )}

      <MediaPickerModal
        open={!!pickerTarget}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (!pickerTarget) return;
          if (pickerTarget === "hero.desktopImage") {
            updateDoc((d) => ({ ...d, hero: { ...d.hero, desktopImage: url } }));
          } else if (pickerTarget === "hero.mobileImage") {
            updateDoc((d) => ({ ...d, hero: { ...d.hero, mobileImage: url } }));
          } else if (pickerTarget === "seo.ogImage") {
            updateDoc((d) => ({ ...d, seo: { ...d.seo, ogImage: url } }));
          } else if (pickerTarget.startsWith("section.")) {
            const idx = Number(pickerTarget.split(".")[1]);
            updateDoc((d) => ({
              ...d,
              sections: d.sections.map((s, i) => (i === idx ? { ...s, imageUrl: url } : s)),
            }));
          }
        }}
      />
    </div>
  );
}
