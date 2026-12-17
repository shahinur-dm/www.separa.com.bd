"use client";

import { useState } from "react";
import { CalendarCheck, Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { BookingModal } from "@/components/forms/BookingModal";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import type { AppLocale } from "@/lib/utils";

interface PackageActionButtonsProps {
  bookingType: "hajj" | "umrah" | "tour";
  itemId: string;
  itemSlug: string;
  itemTitle: string;
  whatsappNumber: string;
  sourcePage: string;
  locale: AppLocale;
  bookLabel?: string;
}

export function PackageActionButtons({
  bookingType,
  itemId,
  itemSlug,
  itemTitle,
  whatsappNumber,
  sourcePage,
  locale,
  bookLabel,
}: PackageActionButtonsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: itemTitle, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setModalOpen(true)} size="lg" data-testid="book-now-btn">
          <CalendarCheck className="h-4 w-4" />
          <span>{bookLabel || (locale === "bn" ? "এখনই বুক করুন" : "Book Now")}</span>
        </Button>

        <WhatsAppButton
          phone={whatsappNumber}
          message={`Assalamu Alaikum, I would like to book / inquire about: ${itemTitle}`}
          label={locale === "bn" ? "হোয়াটসঅ্যাপে বুক করুন" : "Book via WhatsApp"}
          size="lg"
        />

        <Button variant="outline" size="lg" onClick={handleShare}>
          {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
          <span>
            {copied
              ? locale === "bn"
                ? "কপি হয়েছে"
                : "Link Copied"
              : locale === "bn"
                ? "শেয়ার করুন"
                : "Share Package"}
          </span>
        </Button>
      </div>

      <BookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        bookingType={bookingType}
        itemId={itemId}
        itemSlug={itemSlug}
        itemTitle={itemTitle}
        sourcePage={sourcePage}
        locale={locale}
      />
    </>
  );
}
