"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  defaultMessage: string;
  label: string;
}

export function FloatingWhatsApp({
  whatsappNumber,
  defaultMessage,
  label,
}: FloatingWhatsAppProps) {
  const href = buildWhatsAppUrl(whatsappNumber, defaultMessage);

  const trackClick = () => {
    fetch("/api/public/whatsapp-click", { method: "POST" }).catch(() => {});
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={trackClick}
      aria-label={label}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#15803D] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/25 transition-transform hover:scale-105 hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
}
