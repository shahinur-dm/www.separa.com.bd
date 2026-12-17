"use client";

import { useEffect, useState } from "react";
import { Check, Languages } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";

interface TranslatableItem {
  _id: string;
  title?: { en: string; bn: string };
  label?: { en: string; bn: string };
  subtitle?: { en: string; bn: string };
  pageKey?: string;
  sectionKey?: string;
}

export function TranslationsManager() {
  const [resource, setResource] = useState<"page-content" | "services" | "navigation">("page-content");
  const [items, setItems] = useState<TranslatableItem[]>([]);
  const [savedId, setSavedId] = useState<string | null>(null);

  const load = async (resName: string) => {
    const r = await fetch(`/api/admin/resource/${resName}?limit=50`);
    const d = await r.json();
    setItems(d.items || []);
  };

  useEffect(() => {
    load(resource).catch(() => {});
  }, [resource]);

  const updateItem = (idx: number, field: "title" | "label" | "subtitle", lang: "en" | "bn", val: string) => {
    setItems((prev) =>
      prev.map((it, i) =>
        i === idx
          ? {
              ...it,
              [field]: { ...(it[field] || { en: "", bn: "" }), [lang]: val },
            }
          : it
      )
    );
  };

  const saveRow = async (item: TranslatableItem) => {
    const res = await fetch(`/api/admin/resource/${resource}/${item._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (res.ok) {
      setSavedId(item._id);
      setTimeout(() => setSavedId(null), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#062B5B]">
            <Languages className="h-6 w-6 text-[#0057D9]" />
            <span>English &amp; Bengali Content Manager</span>
          </h1>
          <p className="text-sm text-[#64748B]">
            Side-by-side bilingual editor for page sections, quick services, and navigation items.
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { key: "page-content", label: "Page Sections" },
            { key: "services", label: "Service Cards" },
            { key: "navigation", label: "Navigation Menu" },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setResource(t.key as "page-content" | "services" | "navigation")}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                resource === t.key
                  ? "bg-[#0057D9] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#062B5B]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item, idx) => {
          const primaryField = resource === "navigation" ? "label" : "title";
          const primaryObj = item[primaryField] || { en: "", bn: "" };
          return (
            <div key={item._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-[#0057D9]">
                  {item.pageKey ? `${item.pageKey} / ${item.sectionKey}` : primaryObj.en}
                </span>
                <Button size="sm" onClick={() => saveRow(item)}>
                  {savedId === item._id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>Save Row</span>
                  )}
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">English</label>
                  <Input
                    value={primaryObj.en}
                    onChange={(e) => updateItem(idx, primaryField, "en", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">বাংলা (Bengali)</label>
                  <Input
                    value={primaryObj.bn}
                    onChange={(e) => updateItem(idx, primaryField, "bn", e.target.value)}
                  />
                </div>
              </div>

              {item.subtitle && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Subtitle (EN)</label>
                    <Textarea
                      rows={2}
                      value={item.subtitle.en}
                      onChange={(e) => updateItem(idx, "subtitle", "en", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Subtitle (BN)</label>
                    <Textarea
                      rows={2}
                      value={item.subtitle.bn}
                      onChange={(e) => updateItem(idx, "subtitle", "bn", e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
