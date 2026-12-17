import type { Metadata } from "next";
import { headers } from "next/headers";
import { Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Shukran Air International & SEPARA Overseas",
    template: "%s | Shukran Air International & SEPARA Overseas",
  },
  description:
    "Trusted international travel, Hajj 2028, Umrah packages, Expat Special Air Fares, Overseas Recruitment, Visa Verification & Medical Support in Bangladesh.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hdrs = await headers();
  const intlLocale = hdrs.get("x-next-intl-locale");
  const lang = intlLocale === "bn" ? "bn" : "en";

  return (
    <html lang={lang} className={`${plusJakarta.variable} ${hindSiliguri.variable}`}>
      <body className="min-h-screen bg-white text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
