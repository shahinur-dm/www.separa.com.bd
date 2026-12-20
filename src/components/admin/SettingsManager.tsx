"use client";

import { useEffect, useState } from "react";
import { Check, AlertCircle, Image as ImageIcon } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import { BrandLogos } from "@/components/shared/BrandLogos";
import { MediaPickerModal } from "./MediaPickerModal";

export function SettingsManager({ mode }: { mode: "website" | "contact" }) {
  const [settings, setSettings] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<
    "logoUrl" | "shukranLogoUrl" | "separaLogoUrl" | null
  >(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || {}))
      .catch(() => setErr("Failed to load settings"));
  }, []);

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
    setSaving(false);
    if (res.ok) setSavedMsg("Settings saved and published immediately.");
    else setErr("Failed to save settings (check manage_settings permission).");
  };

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
