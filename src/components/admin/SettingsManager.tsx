"use client";

import { useEffect, useState } from "react";
import { Check, AlertCircle, Image as ImageIcon } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import { MediaPickerModal } from "./MediaPickerModal";

export function SettingsManager({ mode }: { mode: "website" | "contact" }) {
  const [settings, setSettings] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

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

          <div>
            <label className="mb-1 block text-xs font-bold">Brand Logo URL</label>
            <div className="flex gap-2">
              <Input
                value={String(settings.logoUrl || "")}
                onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
              />
              <Button type="button" variant="secondary" onClick={() => setPickerOpen(true)}>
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
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => setSettings({ ...settings, logoUrl: url })}
      />
    </form>
  );
}
