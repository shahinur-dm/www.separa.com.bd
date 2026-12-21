"use client";

import { useState } from "react";
import { Share2, Copy, Check, Facebook, MessageCircle } from "lucide-react";
import { type AppLocale } from "@/lib/utils";

export function BlogShareActions({
  title,
  url,
  locale,
}: {
  title: string;
  url: string;
  locale: AppLocale;
}) {
  const [copied, setCopied] = useState(false);

  const shareText = encodeURIComponent(title);
  const shareUrl = encodeURIComponent(url);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#64748B]">
        <Share2 className="h-3.5 w-3.5 text-[#0057D9]" />
        <span>{locale === "bn" ? "শেয়ার করুন:" : "Share:"}</span>
      </span>

      <a
        href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#166534]"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        <span>WhatsApp</span>
      </a>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
      >
        <Facebook className="h-3.5 w-3.5" />
        <span>Facebook</span>
      </a>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:border-[#0057D9] hover:text-[#0057D9]"
      >
        <span>LinkedIn</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:border-[#0057D9] hover:text-[#0057D9]"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? (locale === "bn" ? "কপি হয়েছে" : "Copied!") : (locale === "bn" ? "লিংক কপি" : "Copy Link")}</span>
      </button>
    </div>
  );
}
