import { Globe2 } from "lucide-react";

export function CountryFlag({ slug, className = "h-6 w-9" }: { slug: string; className?: string }) {
  const key = slug.toLowerCase();

  if (key.includes("kuwait") || key === "kw") {
    if (key.includes("bangladesh") || key === "bd") {
    return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#006A4E" />
        <circle cx="16" cy="12" r="7" fill="#F42A41" />
      </svg>
    );
  }

  return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="8" y="0" fill="#007A3D" />
        <rect width="36" height="8" y="8" fill="#FFFFFF" />
        <rect width="36" height="8" y="16" fill="#CE1126" />
        <polygon points="0,0 10,8 10,16 0,24" fill="#000000" />
      </svg>
    );
  }

  if (key.includes("maldives") || key === "mv") {
    if (key.includes("bangladesh") || key === "bd") {
    return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#006A4E" />
        <circle cx="16" cy="12" r="7" fill="#F42A41" />
      </svg>
    );
  }

  return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#D21034" />
        <rect x="6" y="5" width="24" height="14" fill="#007E3A" />
        <circle cx="19.5" cy="12" r="4.5" fill="#FFFFFF" />
        <circle cx="21" cy="12" r="4.5" fill="#007E3A" />
      </svg>
    );
  }

  if (key.includes("saudi") || key === "sa") {
    if (key.includes("bangladesh") || key === "bd") {
    return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#006A4E" />
        <circle cx="16" cy="12" r="7" fill="#F42A41" />
      </svg>
    );
  }

  return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#006C35" />
        <rect x="8" y="9" width="20" height="2.2" rx="1" fill="#FFFFFF" />
        <rect x="10" y="14" width="16" height="1.5" rx="0.75" fill="#FFFFFF" />
      </svg>
    );
  }

  if (key.includes("italy") || key === "it") {
    if (key.includes("bangladesh") || key === "bd") {
    return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#006A4E" />
        <circle cx="16" cy="12" r="7" fill="#F42A41" />
      </svg>
    );
  }

  return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="12" height="24" x="0" fill="#009246" />
        <rect width="12" height="24" x="12" fill="#FFFFFF" />
        <rect width="12" height="24" x="24" fill="#CE2B37" />
      </svg>
    );
  }

  if (key.includes("singapore") || key === "sg") {
    if (key.includes("bangladesh") || key === "bd") {
    return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#006A4E" />
        <circle cx="16" cy="12" r="7" fill="#F42A41" />
      </svg>
    );
  }

  return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="12" y="0" fill="#EF3340" />
        <rect width="36" height="12" y="12" fill="#FFFFFF" />
        <circle cx="9.5" cy="6" r="3.5" fill="#FFFFFF" />
        <circle cx="11" cy="6" r="3.2" fill="#EF3340" />
      </svg>
    );
  }

  if (key.includes("malaysia") || key === "my") {
    if (key.includes("bangladesh") || key === "bd") {
    return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#006A4E" />
        <circle cx="16" cy="12" r="7" fill="#F42A41" />
      </svg>
    );
  }

  return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#FFFFFF" />
        <rect width="36" height="3.5" y="0" fill="#CC0001" />
        <rect width="36" height="3.5" y="7" fill="#CC0001" />
        <rect width="36" height="3.5" y="14" fill="#CC0001" />
        <rect width="36" height="3.5" y="20.5" fill="#CC0001" />
        <rect width="18" height="13" fill="#010066" />
        <circle cx="8" cy="6.5" r="3.5" fill="#FFCC00" />
        <circle cx="9.5" cy="6.5" r="3" fill="#010066" />
      </svg>
    );
  }

  if (key.includes("bangladesh") || key === "bd") {
    return (
      <svg viewBox="0 0 36 24" className={`${className} rounded-xs shadow-2xs border border-black/10`} aria-hidden="true">
        <rect width="36" height="24" fill="#006A4E" />
        <circle cx="16" cy="12" r="7" fill="#F42A41" />
      </svg>
    );
  }

  return (
    <span className="inline-flex h-6 w-9 items-center justify-center rounded-xs border border-[#E2E8F0] bg-[#EFF6FF] text-[#0057D9]">
      <Globe2 className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}
