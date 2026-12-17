"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

interface WhatsAppButtonProps {
  phone: string;
  message: string;
  label: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function WhatsAppButton({
  phone,
  message,
  label,
  className,
  size = "md",
}: WhatsAppButtonProps) {
  const sizes = {
    sm: "h-9 px-3.5 text-xs rounded-lg",
    md: "h-11 px-4 text-sm rounded-xl",
    lg: "h-12 px-6 text-base rounded-xl",
  };

  return (
    <a
      href={buildWhatsAppUrl(phone, message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        fetch("/api/public/whatsapp-click", { method: "POST" }).catch(() => {});
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 bg-[#15803D] font-semibold text-white shadow-sm transition-colors hover:bg-[#166534]",
        sizes[size],
        className
      )}
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
}
