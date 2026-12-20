"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, AlertCircle, Image as ImageIcon, Upload, RotateCcw, Globe } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import { BrandLogos } from "@/components/shared/BrandLogos";
import { MediaPickerModal } from "./MediaPickerModal";

interface FaviconState {
  customFaviconEnabled: boolean;
  faviconVersion: string;
  publishedSourceName: string | null;
  hasDraft: boolean;
  draftVersion: string | null;
  draftSourceName: string | null;
}

export function SettingsManager({ mode }: { mode: "website" | "contact" }) {
  const router = useRouter();
  const faviconInputRef = useRef<HTMLInputElement | null>(null);
  const [settings, setSettings] = useState<Record<string, unknown> | null>(null);
  const [faviconState, setFaviconState] = useState<FaviconState>({
    customFaviconEnabled: false,
    faviconVersion: "1",
    publishedSourceName: null,
    hasDraft: false,
    draftVersion: null,
    draftSourceName: null,
  });
  const [faviconUploading, setFaviconUploading] = useState(false);
  const [faviconSaving, setFaviconSaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<
    "logoUrl" | "shukranLogoUrl" | "separaLogoUrl" | null
  >(null);

  const loadSettingsAndFavicon = async () => {
    try {
      const [settingsRes, faviconRes] = await Promise.all([
        fetch("/api/admin/settings"),
        mode === "website" ? fetch("/api/admin/favicon") : Promise.resolve(null),
      ]);
      const sData = await settingsRes.json();
      setSettings(sData.settings || {});
      if (faviconRes && faviconRes.ok) {
        const fData = await faviconRes.json();
        setFaviconState({
          customFaviconEnabled: Boolean(fData.customFaviconEnabled),
          faviconVersion: String(fData.faviconVersion || "1"),
          publishedSourceName: fData.publishedSourceName || null,
          hasDraft: Boolean(fData.hasDraft),
          draftVersion: fData.draftVersion || null,
          draftSourceName: fData.draftSourceName || null,
        });
      }
    } catch {
      setErr("Failed to load settings");
    }
  };

  useEffect(() => {
    loadSettingsAndFavicon();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  if (!settings) {
    return <div className="py-10 text-center text-sm text-[#64748B]">Loading settings...</div>;
  }

  const getLoc = (key: string) =>
    (settings[key] as { en?: string; bn?: string } | undefined) || { en: "", bn: "" };

  const setLoc = (key: string, lang: "en" | "bn", val: string) => {
    setSettings({
      ...settings,
      [key]: { ...getLoc(key), [lang]: val },
    });
  };

  const handleFaviconUpload = async (file: File | undefined) => {
    if (!file) return;
    setFaviconUploading(true);
    setErr(null);
    setSavedMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/favicon", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to process favicon image.");
      } else {
        setFaviconState((prev) => ({
          ...prev,
          hasDraft: true,
          draftVersion: String(data.draftVersion),
          draftSourceName: data.sourceName || file.name,
        }));
        setSavedMsg(
          `Favicon auto-resized (${(data.generatedSizes || []).length} sizes ready). Click Save Changes to publish.`
        );
      }
    } catch {
      setErr("Failed to upload favicon image.");
    } finally {
      setFaviconUploading(false);
      if (faviconInputRef.current) faviconInputRef.current.value = "";
    }
  };

  const handleSaveFavicon = async () => {
    setFaviconSaving(true);
    setErr(null);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/admin/favicon", { method: "PUT" });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to save custom favicon.");
      } else {
        const nextV = String(data.faviconVersion || Date.now());
        setFaviconState((prev) => ({
          ...prev,
          customFaviconEnabled: true,
          faviconVersion: nextV,
          publishedSourceName: prev.draftSourceName || prev.publishedSourceName,
          hasDraft: false,
          draftVersion: null,
        }));
        setSavedMsg("Custom favicon saved and cache-busted across all public & admin pages.");
        router.refresh();
      }
    } catch {
      setErr("Failed to publish custom favicon.");
    } finally {
      setFaviconSaving(false);
    }
  };

  const handleRestoreDefaultFavicon = async () => {
    setFaviconSaving(true);
    setErr(null);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/admin/favicon", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to restore default brand favicon.");
      } else {
        setFaviconState({
          customFaviconEnabled: false,
          faviconVersion: String(data.faviconVersion || Date.now()),
          publishedSourceName: null,
          hasDraft: false,
          draftVersion: null,
          draftSourceName: null,
        });
        setSavedMsg("Restored original default brand favicon across all pages.");
        router.refresh();
      }
    } catch {
      setErr("Failed to restore default brand favicon.");
    } finally {
      setFaviconSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    setSavedMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });

    let faviconCommitOk = true;
    if (res.ok && mode === "website" && faviconState.hasDraft) {
      const favRes = await fetch("/api/admin/favicon", { method: "PUT" });
      if (favRes.ok) {
        const favData = await favRes.json();
        setFaviconState((prev) => ({
          ...prev,
          customFaviconEnabled: true,
          faviconVersion: String(favData.faviconVersion || Date.now()),
          publishedSourceName: prev.draftSourceName || prev.publishedSourceName,
          hasDraft: false,
          draftVersion: null,
        }));
      } else {
        faviconCommitOk = false;
      }
    }

    setSaving(false);
    if (res.ok && faviconCommitOk) {
      setSavedMsg("Settings saved and published immediately.");
      router.refresh();
    } else {
      setErr("Failed to save settings (check manage_settings permission).");
    }
  };

  const previewTab16Url = faviconState.hasDraft && faviconState.draftVersion
    ? `/api/favicon/favicon-16x16.png?scope=draft&v=${faviconState.draftVersion}`
    : faviconState.customFaviconEnabled
      ? `/api/favicon/favicon-16x16.png?v=${faviconState.faviconVersion}`
      : `/favicon-16x16.png?v=${faviconState.faviconVersion}`;

  const preview48Url = faviconState.hasDraft && faviconState.draftVersion
    ? `/api/favicon/favicon-48x48.png?scope=draft&v=${faviconState.draftVersion}`
    : faviconState.customFaviconEnabled
      ? `/api/favicon/favicon-48x48.png?v=${faviconState.faviconVersion}`
      : `/favicon-48x48.png?v=${faviconState.faviconVersion}`;

  const preview192Url = faviconState.hasDraft && faviconState.draftVersion
    ? `/api/favicon/icon-192x192.png?scope=draft&v=${faviconState.draftVersion}`
    : faviconState.customFaviconEnabled
      ? `/api/favicon/icon-192x192.png?v=${faviconState.faviconVersion}`
      : `/icon-192x192.png?v=${faviconState.faviconVersion}`;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#062B5B]">
          {mode === "contact" ? "Contact & Social Settings" : "Website Settings"}
        </h1>
        <p className="text-sm text-[#64748B]">
          {mode === "contact"
            ? "Manage Head Office address, hotline, WhatsApp number, email, Google Maps, and social links."
            : "Manage company branding, logo, intro loader duration, default Hajj year, and footer texts."}
        </p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
          <Check className="h-4 w-4" />
          <span>{savedMsg}</span>
        </div>
      )}
      {err && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>{err}</span>
        </div>
      )}

      {mode === "website" ? (
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Company Name (EN)</label>
              <Input value={getLoc("companyName").en || ""} onChange={(e) => setLoc("companyName", "en", e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Company Name (BN)</label>
              <Input value={getLoc("companyName").bn || ""} onChange={(e) => setLoc("companyName", "bn", e.target.value)} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Active Hajj Year</label>
              <Input
                value={String(settings.defaultHajjYear || "2028")}
                onChange={(e) => setSettings({ ...settings, defaultHajjYear: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Intro Loader Max (ms)</label>
              <Input
                type="number"
                min={300}
                max={800}
                value={Number(settings.introLoaderMaxMs || 650)}
                onChange={(e) => setSettings({ ...settings, introLoaderMaxMs: Number(e.target.value) })}
              />
            </div>
            <label className="flex items-center gap-2 pt-6 text-xs font-bold">
              <input
                type="checkbox"
                checked={Boolean(settings.introLoaderEnabled)}
                onChange={(e) => setSettings({ ...settings, introLoaderEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#0057D9]"
              />
              <span>Enable Branded Logo Intro Loader</span>
            </label>
          </div>

          {/* Dual Horizontal Brand Logos Management */}
          <div className="space-y-4 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/40 p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-extrabold text-[#062B5B]">
                  Horizontal Brand Logos (Header &amp; Footer)
                </h2>
                <p className="text-xs text-[#64748B]">
                  Shukran Air International (Left) and SEPARA Overseas (Right) displayed side by side.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 shadow-2xs">
                <BrandLogos
                  variant="header"
                  shukranLogoUrl={String(settings.shukranLogoUrl || "/images/brand/shukran-logo.png")}
                  shukranLogoAlt={getLoc("shukranLogoAlt").en || "Shukran Air International"}
                  separaLogoUrl={String(settings.separaLogoUrl || "/images/brand/separa-logo.png")}
                  separaLogoAlt={getLoc("separaLogoAlt").en || "SEPARA Overseas (RL-2445)"}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <label className="block text-xs font-bold text-[#062B5B]">
                  Shukran Air International Logo (Left)
                </label>
                <div className="flex gap-2">
                  <Input
                    value={String(settings.shukranLogoUrl || "/images/brand/shukran-logo.png")}
                    onChange={(e) => setSettings({ ...settings, shukranLogoUrl: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setPickerTarget("shukranLogoUrl")}
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span>Pick</span>
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="Alt Text (EN)"
                    value={getLoc("shukranLogoAlt").en || ""}
                    onChange={(e) => setLoc("shukranLogoAlt", "en", e.target.value)}
                  />
                  <Input
                    placeholder="Alt Text (BN)"
                    value={getLoc("shukranLogoAlt").bn || ""}
                    onChange={(e) => setLoc("shukranLogoAlt", "bn", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <label className="block text-xs font-bold text-[#062B5B]">
                  SEPARA Overseas Logo (Right)
                </label>
                <div className="flex gap-2">
                  <Input
                    value={String(settings.separaLogoUrl || "/images/brand/separa-logo.png")}
                    onChange={(e) => setSettings({ ...settings, separaLogoUrl: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setPickerTarget("separaLogoUrl")}
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span>Pick</span>
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="Alt Text (EN)"
                    value={getLoc("separaLogoAlt").en || ""}
                    onChange={(e) => setLoc("separaLogoAlt", "en", e.target.value)}
                  />
                  <Input
                    placeholder="Alt Text (BN)"
                    value={getLoc("separaLogoAlt").bn || ""}
                    onChange={(e) => setLoc("separaLogoAlt", "bn", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Intro Loader Combined Logo URL</label>
            <div className="flex gap-2">
              <Input
                value={String(settings.logoUrl || "")}
                onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
              />
              <Button type="button" variant="secondary" onClick={() => setPickerTarget("logoUrl")}>
                <ImageIcon className="h-4 w-4" />
                <span>Library</span>
              </Button>
            </div>
          </div>

          {/* Favicon Management Section */}
          <div className="space-y-4 rounded-2xl border border-[#BFDBFE] bg-[#F8FAFF] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#062B5B]">
                  <Globe className="h-4 w-4 text-[#0057D9]" />
                  <span>Favicon Management (Browser Tab, Bookmarks &amp; Mobile Shortcut)</span>
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Uploads are automatically resized into favicon.ico, 16×16, 32×32, 48×48, 180×180 (Apple Touch), 192×192, and 512×512 PNG &amp; ICO app icons with automatic cache invalidation.
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  faviconState.hasDraft
                    ? "bg-amber-100 text-amber-800"
                    : faviconState.customFaviconEnabled
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-[#EFF6FF] text-[#0057D9]"
                }`}
              >
                {faviconState.hasDraft
                  ? "Draft Preview Staged"
                  : faviconState.customFaviconEnabled
                    ? `Custom Active (v${faviconState.faviconVersion})`
                    : `Default Brand Symbol (v${faviconState.faviconVersion})`}
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
              {/* Live Browser Tab + Icon Size Previews */}
              <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Live Favicon Preview
                </p>

                {/* Simulated Browser Tab */}
                <div className="rounded-lg bg-[#E2E8F0]/70 p-2">
                  <div className="inline-flex max-w-full items-center gap-2 rounded-t-md bg-white px-3 py-1.5 shadow-2xs">
                    <Image
                      src={previewTab16Url}
                      alt="Browser Tab 16x16 Favicon Preview"
                      width={16}
                      height={16}
                      unoptimized
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                    <span className="truncate text-xs font-semibold text-[#0F172A]">
                      Shukran Air International &amp; SEPARA
                    </span>
                  </div>
                </div>

                {/* Desktop 48x48 & Mobile Shortcut 192x192 Preview */}
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <div className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] px-3 py-2">
                    <Image
                      src={preview48Url}
                      alt="48x48 Favicon Preview"
                      width={48}
                      height={48}
                      unoptimized
                      className="h-10 w-10 object-contain"
                    />
                    <div className="text-[11px]">
                      <div className="font-bold text-[#062B5B]">48×48 / .ICO</div>
                      <div className="text-[#64748B]">Bookmarks &amp; Search</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] px-3 py-2">
                    <Image
                      src={preview192Url}
                      alt="192x192 App Icon Preview"
                      width={64}
                      height={64}
                      unoptimized
                      className="h-12 w-12 rounded-xl object-contain"
                    />
                    <div className="text-[11px]">
                      <div className="font-bold text-[#062B5B]">180×180 &amp; 512×512</div>
                      <div className="text-[#64748B]">Apple / Android Shortcut</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload, Auto-Resize, Save & Restore Actions */}
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Upload &amp; Replace Favicon
                  </p>
                  <input
                    ref={faviconInputRef}
                    type="file"
                    aria-label="Upload favicon file"
                    accept=".png,.svg,.jpg,.jpeg,.webp,.ico,image/png,image/svg+xml,image/jpeg,image/webp,image/x-icon"
                    className="hidden"
                    onChange={(e) => handleFaviconUpload(e.target.files?.[0])}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={faviconUploading || faviconSaving}
                      onClick={() => faviconInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4" />
                      <span>
                        {faviconUploading
                          ? "Resizing All Sizes..."
                          : faviconState.customFaviconEnabled || faviconState.hasDraft
                            ? "Replace Favicon"
                            : "Upload Favicon"}
                      </span>
                    </Button>

                    <Button
                      type="button"
                      disabled={!faviconState.hasDraft || faviconSaving || faviconUploading}
                      onClick={handleSaveFavicon}
                    >
                      <Check className="h-4 w-4" />
                      <span>{faviconSaving ? "Publishing..." : "Save Favicon Changes"}</span>
                    </Button>
                  </div>
                  {faviconState.hasDraft && faviconState.draftSourceName ? (
                    <p className="text-[11px] font-semibold text-[#0057D9]">
                      Auto-resized from: {faviconState.draftSourceName}. Click Save Favicon Changes or Save Settings to publish.
                    </p>
                  ) : faviconState.customFaviconEnabled && faviconState.publishedSourceName ? (
                    <p className="text-[11px] text-[#64748B]">
                      Active source: {faviconState.publishedSourceName}
                    </p>
                  ) : (
                    <p className="text-[11px] text-[#64748B]">
                      Using original Shukran &amp; SEPARA brand emblem icon.
                    </p>
                  )}
                </div>

                <div className="border-t border-[#E2E8F0] pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      faviconSaving ||
                      faviconUploading ||
                      (!faviconState.customFaviconEnabled && !faviconState.hasDraft)
                    }
                    onClick={handleRestoreDefaultFavicon}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restore Default Brand Favicon</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Footer Disclaimer (EN)</label>
              <Textarea value={getLoc("footerDisclaimer").en || ""} onChange={(e) => setLoc("footerDisclaimer", "en", e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Footer Disclaimer (BN)</label>
              <Textarea value={getLoc("footerDisclaimer").bn || ""} onChange={(e) => setLoc("footerDisclaimer", "bn", e.target.value)} />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Hotline Number</label>
              <Input value={String(settings.hotline || "")} onChange={(e) => setSettings({ ...settings, hotline: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">WhatsApp Number (International)</label>
              <Input value={String(settings.whatsappNumber || "")} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Official Email</label>
              <Input value={String(settings.email || "")} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Header WhatsApp Label (EN)</label>
              <Input
                value={getLoc("whatsappButtonLabel").en || "WhatsApp"}
                onChange={(e) => setLoc("whatsappButtonLabel", "en", e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Header WhatsApp Label (BN)</label>
              <Input
                value={getLoc("whatsappButtonLabel").bn || "হোয়াটসঅ্যাপ"}
                onChange={(e) => setLoc("whatsappButtonLabel", "bn", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">WhatsApp Default Message (EN)</label>
              <Input
                value={getLoc("whatsappDefaultMessage").en || ""}
                onChange={(e) => setLoc("whatsappDefaultMessage", "en", e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">WhatsApp Default Message (BN)</label>
              <Input
                value={getLoc("whatsappDefaultMessage").bn || ""}
                onChange={(e) => setLoc("whatsappDefaultMessage", "bn", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Head Office Address (EN)</label>
              <Textarea value={getLoc("headOfficeAddress").en || ""} onChange={(e) => setLoc("headOfficeAddress", "en", e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Head Office Address (BN)</label>
              <Textarea value={getLoc("headOfficeAddress").bn || ""} onChange={(e) => setLoc("headOfficeAddress", "bn", e.target.value)} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Google Map Embed URL</label>
              <Input value={String(settings.googleMapEmbedUrl || "")} onChange={(e) => setSettings({ ...settings, googleMapEmbedUrl: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Google Map Directions URL</label>
              <Input value={String(settings.googleMapDirectionsUrl || "")} onChange={(e) => setSettings({ ...settings, googleMapDirectionsUrl: e.target.value })} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Office Route Video URL</label>
              <Input value={String(settings.officeRouteVideoUrl || "")} onChange={(e) => setSettings({ ...settings, officeRouteVideoUrl: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Facebook Page URL</label>
              <Input value={String(settings.facebookUrl || "")} onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">YouTube Channel URL</label>
              <Input value={String(settings.youtubeUrl || "")} onChange={(e) => setSettings({ ...settings, youtubeUrl: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      <Button type="submit" disabled={saving} size="lg">
        {saving ? "Saving..." : "Save Settings"}
      </Button>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget) {
            setSettings({ ...settings, [pickerTarget]: url });
          }
          setPickerTarget(null);
        }}
      />
    </form>
  );
}
