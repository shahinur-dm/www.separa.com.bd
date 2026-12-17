import Link from "next/link";
import Image from "next/image";
import { StaggerGrid, StaggerItem, ScrollReveal } from "@/components/shared/ScrollReveal";
import {
  Landmark,
  MoonStar,
  Briefcase,
  Clapperboard,
  PlaneTakeoff,
  Palmtree,
  HeartPulse,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

export interface ServiceDTO {
  _id: string;
  slug: string;
  gridPosition: number;
  gridRow: number;
  title: LocalizedText;
  description: LocalizedText;
  imageUrl?: string;
  iconName?: string;
  href: string;
  isFullWidth?: boolean;
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Landmark,
  MoonStar,
  Briefcase,
  Clapperboard,
  PlaneTakeoff,
  Palmtree,
  HeartPulse,
  ShieldCheck,
};

export function QuickServiceGrid({
  services,
  locale,
  sectionTitle,
  sectionSubtitle,
}: {
  services: ServiceDTO[];
  locale: AppLocale;
  sectionTitle: string;
  sectionSubtitle: string;
}) {
  const row1 = services.filter((s) => s.gridRow === 1);
  const row2 = services.filter((s) => s.gridRow === 2);
  const row3 = services.filter((s) => s.gridRow === 3);
  const row4 = services.filter((s) => s.gridRow === 4 || s.isFullWidth);

  const renderCard = (s: ServiceDTO, tall = false) => {
    const Icon = ICONS[s.iconName || "Landmark"] || Landmark;
    const href = `/${locale}${s.href.startsWith("/") ? s.href : `/${s.href}`}`;
    return (
      <StaggerItem key={s._id}>
        <Link
          href={href}
          className={`group relative flex h-full flex-col justify-end overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#062B5B] p-6 text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#2563EB] hover:shadow-xl ${
            tall ? "min-h-[210px]" : "min-h-[185px]"
          }`}
        >
          {s.imageUrl && (
            <Image
              src={s.imageUrl}
              alt={localizeField(s.title, locale)}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover opacity-60 transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#062B5B] via-[#062B5B]/75 to-[#062B5B]/25" />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <span className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-blue-100 backdrop-blur-xs">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-bold leading-snug text-white sm:text-xl">
                {localizeField(s.title, locale)}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-blue-100 sm:text-sm">
                {localizeField(s.description, locale)}
              </p>
            </div>
            <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-transform group-hover:translate-x-1">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </StaggerItem>
    );
  };

  return (
    <section className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0057D9]">
              {locale === "bn" ? "এক নজরে সেবাসমূহ" : "Quick Service Portal"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#062B5B] sm:text-3xl">
              {sectionTitle}
            </h2>
          </div>
          <p className="max-w-xl text-sm text-[#64748B]">{sectionSubtitle}</p>
        </div>

        <div className="space-y-4">
          {/* Row 1: 2 Columns (Hajj Package, Umrah Package) */}
          {row1.length > 0 && (
            <StaggerGrid className="grid gap-4 md:grid-cols-2">
              {row1.map((s) => renderCard(s, true))}
            </StaggerGrid>
          )}

          {/* Row 2: 3 Columns (Visa Information, Company Activities & Video Gallery, Special Air Ticket) */}
          {row2.length > 0 && (
            <StaggerGrid className="grid gap-4 md:grid-cols-3">
              {row2.map((s) => renderCard(s, false))}
            </StaggerGrid>
          )}

          {/* Row 3: 2 Columns (Tour Package, Medical Information) */}
          {row3.length > 0 && (
            <StaggerGrid className="grid gap-4 md:grid-cols-2">
              {row3.map((s) => renderCard(s, false))}
            </StaggerGrid>
          )}

          {/* Bottom: Full-width VISA CHECK Action */}
          <ScrollReveal>
          {row4.map((s) => {
            const href = `/${locale}${s.href.startsWith("/") ? s.href : `/${s.href}`}`;
            return (
              <Link
                key={s._id}
                href={href}
                className="group flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-[#0057D9] bg-[#EFF6FF] p-5 transition-all hover:bg-[#0057D9] hover:text-white sm:flex-row sm:items-center sm:px-7"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0057D9] text-white group-hover:bg-white group-hover:text-[#0057D9]">
                    <ShieldCheck className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#062B5B] group-hover:text-white">
                      {localizeField(s.title, locale)}
                    </h3>
                    <p className="text-xs text-[#64748B] group-hover:text-blue-100 sm:text-sm">
                      {localizeField(s.description, locale)}
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0057D9] px-5 py-2.5 text-sm font-bold text-white group-hover:bg-white group-hover:text-[#0057D9]">
                  <span>{locale === "bn" ? "যাচাই করুন" : "Open Verification Hub"}</span>
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
