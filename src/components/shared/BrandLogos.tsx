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

  // Shukran's calligraphy fills its box densely (2.38:1 aspect ratio) whereas SEPARA (1.98:1)
  // stacks RL-2445, SEPARA, OVERSEAS, and Bangla lettering; scaling SEPARA taller equalizes visual prominence.
  const shukranHeightClass =
    variant === "sidebar"
      ? "h-[18px] w-auto object-contain"
      : variant === "footer"
        ? "h-9 sm:h-10 w-auto object-contain"
        : "h-7 min-[375px]:h-[30px] sm:h-9 xl:h-[44px] w-auto object-contain";

  const separaHeightClass =
    variant === "sidebar"
      ? "h-6 w-auto object-contain"
      : variant === "footer"
        ? "h-11 sm:h-[52px] w-auto object-contain"
        : "h-[35px] min-[375px]:h-[38px] sm:h-[45px] xl:h-[52px] w-auto object-contain -translate-y-1";

  const dividerClass =
    variant === "sidebar"
      ? "h-5 w-px shrink-0 bg-[#E2E8F0]"
      : variant === "footer"
        ? "h-8 sm:h-10 w-px shrink-0 bg-[#E2E8F0]"
        : "h-7 sm:h-9 xl:h-10 w-px shrink-0 bg-[#E2E8F0]";

  return (
    <span
      className={`inline-flex shrink-0 items-center ${
        variant === "sidebar" ? "gap-1.5" : "gap-1.5 sm:gap-2 2xl:gap-3"
      }`}
    >
      <Image
        src={sUrl}
        alt={shukranLogoAlt}
        width={307}
        height={129}
        priority={variant === "header"}
        sizes="(max-width: 640px) 84px, 110px"
        unoptimized={sUrl.startsWith("blob:") || sUrl.startsWith("data:")}
        className={shukranHeightClass}
      />
      <span aria-hidden="true" className={dividerClass} />
      <Image
        src={pUrl}
        alt={separaLogoAlt}
        width={277}
        height={140}
        priority={variant === "header"}
        sizes="(max-width: 640px) 84px, 110px"
        unoptimized={pUrl.startsWith("blob:") || pUrl.startsWith("data:")}
        className={separaHeightClass}
      />
    </span>
  );
}
