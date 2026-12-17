import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

interface DemoImageSpec {
  filename: string;
  width: number;
  height: number;
  bgStart: string;
  bgEnd: string;
  accent: string;
  title: string;
  subtitle: string;
}

const DEMO_IMAGES: DemoImageSpec[] = [
  {
    filename: "hero-hajj.webp",
    width: 1440,
    height: 760,
    bgStart: "#041E42",
    bgEnd: "#0057D9",
    accent: "#60A5FA",
    title: "HAJJ 2028",
    subtitle: "Shukran Air International",
  },
  {
    filename: "hero-umrah.webp",
    width: 1440,
    height: 760,
    bgStart: "#062B5B",
    bgEnd: "#1D4ED8",
    accent: "#93C5FD",
    title: "UMRAH PACKAGES",
    subtitle: "Guided Spiritual Journey",
  },
  {
    filename: "hero-airticket.webp",
    width: 1440,
    height: 760,
    bgStart: "#031B3A",
    bgEnd: "#2563EB",
    accent: "#BAE6FD",
    title: "SPECIAL AIR FARES",
    subtitle: "Expat & Umrah Routes",
  },
  {
    filename: "hero-overseas.webp",
    width: 1440,
    height: 760,
    bgStart: "#062B5B",
    bgEnd: "#0057D9",
    accent: "#BFDBFE",
    title: "SEPARA OVERSEAS",
    subtitle: "Global Workforce Deployment",
  },
  {
    filename: "hero-tours.webp",
    width: 1440,
    height: 760,
    bgStart: "#08336B",
    bgEnd: "#2563EB",
    accent: "#7DD3FC",
    title: "HOLIDAY TOURS",
    subtitle: "Domestic & International",
  },
  {
    filename: "service-hajj.webp",
    width: 800,
    height: 520,
    bgStart: "#062B5B",
    bgEnd: "#0057D9",
    accent: "#60A5FA",
    title: "HAJJ 2028",
    subtitle: "Pre-Registration & Packages",
  },
  {
    filename: "service-umrah.webp",
    width: 800,
    height: 520,
    bgStart: "#0A3A7A",
    bgEnd: "#2563EB",
    accent: "#93C5FD",
    title: "UMRAH",
    subtitle: "14-Day & Custom Plans",
  },
  {
    filename: "service-visa.webp",
    width: 800,
    height: 520,
    bgStart: "#04234B",
    bgEnd: "#1D4ED8",
    accent: "#93C5FD",
    title: "VISA & JOBS",
    subtitle: "Overseas Opportunities",
  },
  {
    filename: "service-gallery.webp",
    width: 800,
    height: 520,
    bgStart: "#062B5B",
    bgEnd: "#0284C7",
    accent: "#BAE6FD",
    title: "ACTIVITIES",
    subtitle: "Photo & Video Gallery",
  },
  {
    filename: "service-ticket.webp",
    width: 800,
    height: 520,
    bgStart: "#031C3D",
    bgEnd: "#0057D9",
    accent: "#7DD3FC",
    title: "AIR TICKET",
    subtitle: "Expat & Umrah Fares",
  },
  {
    filename: "service-tour.webp",
    width: 800,
    height: 520,
    bgStart: "#062B5B",
    bgEnd: "#0EA5E9",
    accent: "#BAE6FD",
    title: "TOUR PACKAGE",
    subtitle: "Cox's Bazar, Malaysia, Maldives",
  },
  {
    filename: "service-medical.webp",
    width: 800,
    height: 520,
    bgStart: "#052652",
    bgEnd: "#2563EB",
    accent: "#93C5FD",
    title: "MEDICAL SUPPORT",
    subtitle: "GAMCA & Wafid Assistance",
  },
  {
    filename: "tour-coxs.webp",
    width: 900,
    height: 560,
    bgStart: "#063673",
    bgEnd: "#0284C7",
    accent: "#BAE6FD",
    title: "COX'S BAZAR",
    subtitle: "Domestic Coastal Retreat",
  },
  {
    filename: "tour-kuakata.webp",
    width: 900,
    height: 560,
    bgStart: "#062B5B",
    bgEnd: "#0369A1",
    accent: "#7DD3FC",
    title: "KUAKATA",
    subtitle: "3-Day Sunrise & Sunset Tour",
  },
  {
    filename: "tour-malaysia.webp",
    width: 900,
    height: 560,
    bgStart: "#041E42",
    bgEnd: "#2563EB",
    accent: "#93C5FD",
    title: "KUALA LUMPUR",
    subtitle: "International Holiday",
  },
  {
    filename: "tour-maldives.webp",
    width: 900,
    height: 560,
    bgStart: "#073B75",
    bgEnd: "#0EA5E9",
    accent: "#E0F2FE",
    title: "MALDIVES",
    subtitle: "Island Resort Getaway",
  },
  {
    filename: "tour-singapore.webp",
    width: 900,
    height: 560,
    bgStart: "#062B5B",
    bgEnd: "#1D4ED8",
    accent: "#BFDBFE",
    title: "SINGAPORE",
    subtitle: "City Discovery Tour",
  },
  {
    filename: "gallery-sendoff.webp",
    width: 960,
    height: 640,
    bgStart: "#062B5B",
    bgEnd: "#0057D9",
    accent: "#93C5FD",
    title: "PILGRIM SEND-OFF",
    subtitle: "Shukran Air International",
  },
  {
    filename: "gallery-deployment.webp",
    width: 960,
    height: 640,
    bgStart: "#04224A",
    bgEnd: "#2563EB",
    accent: "#BAE6FD",
    title: "WORKER DEPLOYMENT",
    subtitle: "SEPARA Overseas",
  },
];

function escapeXml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildSvg(spec: DemoImageSpec): string {
  const safeTitle = escapeXml(spec.title);
  const safeSubtitle = escapeXml(spec.subtitle);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${spec.width}" height="${spec.height}" viewBox="0 0 ${spec.width} ${spec.height}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${spec.bgStart}"/>
      <stop offset="100%" stop-color="${spec.bgEnd}"/>
    </linearGradient>
    <radialGradient id="glow" cx="78%" cy="22%" r="55%">
      <stop offset="0%" stop-color="${spec.accent}" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="${spec.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${spec.width}" height="${spec.height}" fill="url(#g)"/>
  <rect width="${spec.width}" height="${spec.height}" fill="url(#glow)"/>
  <circle cx="${Math.round(spec.width * 0.82)}" cy="${Math.round(spec.height * 0.28)}" r="${Math.round(spec.height * 0.34)}" fill="none" stroke="${spec.accent}" stroke-opacity="0.2" stroke-width="2"/>
  <circle cx="${Math.round(spec.width * 0.82)}" cy="${Math.round(spec.height * 0.28)}" r="${Math.round(spec.height * 0.22)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1.5"/>
  <path d="M0 ${Math.round(spec.height * 0.82)} Q ${Math.round(spec.width * 0.35)} ${Math.round(spec.height * 0.68)} ${spec.width} ${Math.round(spec.height * 0.86)} L ${spec.width} ${spec.height} L 0 ${spec.height} Z" fill="#FFFFFF" fill-opacity="0.06"/>
  <text x="${Math.round(spec.width * 0.08)}" y="${Math.round(spec.height * 0.78)}" fill="#FFFFFF" fill-opacity="0.12" font-family="Arial, sans-serif" font-weight="700" font-size="${Math.round(spec.height * 0.11)}" letter-spacing="4">${safeTitle}</text>
  <text x="${Math.round(spec.width * 0.08)}" y="${Math.round(spec.height * 0.86)}" fill="${spec.accent}" fill-opacity="0.28" font-family="Arial, sans-serif" font-weight="600" font-size="${Math.round(spec.height * 0.04)}">${safeSubtitle}</text>
</svg>`;
}

export async function ensureDemoImages(): Promise<void> {
  const dir = path.resolve(process.cwd(), "public", "images", "demo");
  try {
    await fs.mkdir(dir, { recursive: true });
  } catch {
    // Read-only serverless filesystem (e.g., Vercel); pre-built static demo assets exist in public/images/demo
    return;
  }

  for (const spec of DEMO_IMAGES) {
    const outPath = path.join(dir, spec.filename);
    try {
      await fs.access(outPath);
    } catch {
      try {
        const svgBuffer = Buffer.from(buildSvg(spec));
        await sharp(svgBuffer).webp({ quality: 84 }).toFile(outPath);
      } catch {
        // Ignore write failure on read-only deployment filesystems
      }
    }
  }
}
