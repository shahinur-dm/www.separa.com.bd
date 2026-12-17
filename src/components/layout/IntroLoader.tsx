"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface IntroLoaderProps {
  logoUrl: string;
  enabled?: boolean;
  maxDurationMs?: number;
}

export function IntroLoader({
  logoUrl,
  enabled = true,
  maxDurationMs = 600,
}: IntroLoaderProps) {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    try {
      if (sessionStorage.getItem("shukran_intro_seen") === "1") {
        return;
      }
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      setVisible(true);
      sessionStorage.setItem("shukran_intro_seen", "1");

      const targetDelay = prefersReduced ? 150 : Math.min(Math.max(maxDurationMs, 300), 800);
      const fadeTimer = setTimeout(() => {
        setFading(true);
      }, targetDelay);

      const hideTimer = setTimeout(() => {
        setVisible(false);
      }, targetDelay + (prefersReduced ? 50 : 250));

      // Hard safety ceiling so usable content is never blocked beyond 2.5s
      const safetyTimer = setTimeout(() => {
        setVisible(false);
      }, 2500);

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
        clearTimeout(safetyTimer);
      };
    } catch {
      setVisible(false);
    }
  }, [enabled, maxDurationMs]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading Shukran Air International and SEPARA Overseas"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white transition-opacity duration-300 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="animate-intro-logo flex flex-col items-center gap-6 px-6 text-center">
        {/* Preserve exact uploaded logo and aspect ratio */}
        <Image
          src={logoUrl || "/images/brand/shukran-separa-logo.png"}
          alt="Shukran Air International & SEPARA Overseas"
          width={239}
          height={111}
          priority
          unoptimized={logoUrl.startsWith("blob:") || logoUrl.startsWith("data:")}
          className="h-auto w-56 max-w-[75vw] object-contain sm:w-64"
        />
        <div className="flex flex-col items-center gap-2">
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-[#EFF6FF]">
            <div className="h-full w-1/2 animate-[pulse_1s_ease-in-out_infinite] rounded-full bg-[#0057D9]" />
          </div>
          <span className="text-xs font-medium tracking-wide text-[#64748B]">
            Shukran Air International &amp; SEPARA Overseas
          </span>
        </div>
      </div>
    </div>
  );
}
