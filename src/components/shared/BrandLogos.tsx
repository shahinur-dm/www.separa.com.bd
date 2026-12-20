import Image from "next/image";

interface BrandLogosProps {
  shukranLogoUrl?: string;
  shukranLogoAlt?: string;
  separaLogoUrl?: string;
  separaLogoAlt?: string;
  variant?: "header" | "footer" | "sidebar";
}

export function BrandLogos({
  shukranLogoUrl = "/images/brand/shukran-logo.png",
  shukranLogoAlt = "Shukran Air International",
  separaLogoUrl = "/images/brand/separa-logo.png",
  separaLogoAlt = "SEPARA Overseas (RL-2445)",
  variant = "header",
}: BrandLogosProps) {
  const sUrl = shukranLogoUrl || "/images/brand/shukran-logo.png";
  const pUrl = separaLogoUrl || "/images/brand/separa-logo.png";

  const heightClass =
    variant === "sidebar"
      ? "h-6 w-auto object-contain"
      : variant === "footer"
        ? "h-10 sm:h-12 w-auto object-contain"
        : "h-9 min-[375px]:h-10 sm:h-12 lg:h-[52px] w-auto object-contain";

  const dividerClass =
    variant === "sidebar"
      ? "h-5 w-px shrink-0 bg-[#E2E8F0]"
      : variant === "footer"
        ? "h-8 sm:h-10 w-px shrink-0 bg-[#E2E8F0]"
        : "h-7 sm:h-10 w-px shrink-0 bg-[#E2E8F0]";

  return (
    <span
      className={`inline-flex shrink-0 items-center ${
        variant === "sidebar" ? "gap-1.5" : "gap-2 sm:gap-3"
      }`}
    >
      <Image
        src={sUrl}
        alt={shukranLogoAlt}
        width={307}
        height={129}
        priority={variant === "header"}
        sizes="(max-width: 640px) 110px, 160px"
        unoptimized={sUrl.startsWith("blob:") || sUrl.startsWith("data:")}
        className={heightClass}
      />
      <span aria-hidden="true" className={dividerClass} />
      <Image
        src={pUrl}
        alt={separaLogoAlt}
        width={277}
        height={140}
        priority={variant === "header"}
        sizes="(max-width: 640px) 95px, 140px"
        unoptimized={pUrl.startsWith("blob:") || pUrl.startsWith("data:")}
        className={heightClass}
      />
    </span>
  );
}
