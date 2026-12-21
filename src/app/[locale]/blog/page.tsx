import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, BookOpen } from "lucide-react";
import { getBlogListingData, getSiteShellData } from "@/lib/public-data";
import { getEnv } from "@/lib/env";
import { buildBreadcrumbJsonLd, buildLocalizedMetadata } from "@/lib/seo";
import type { AppLocale } from "@/lib/utils";
import { BlogListingClient } from "@/components/blog/BlogListingClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;

  return buildLocalizedMetadata({
    locale: appLocale,
    path: "/blog",
    title:
      appLocale === "bn"
        ? "ভ্রমণ ব্লগ ও দিকনির্দেশনা | শুকরান এয়ার ইন্টারন্যাশনাল ও সিপারা ওভারসিজ"
        : "Travel Blog & Insights | Shukran Air International & SEPARA Overseas",
    description:
      appLocale === "bn"
        ? "হজ, ওমরাহ, ভিসা ডকুমেন্ট চেকলিস্ট, আন্তর্জাতিক এয়ার টিকেট এবং ভ্রমণ টিপস সম্পর্কিত নির্ভরযোগ্য আর্টিকেল পড়ুন।"
        : "Read practical guides on Hajj 2028 preparation, first-time Umrah advice, visa checklists, affordable international flights, and holiday planning.",
  });
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const q = (sp.q || "").trim();
  const category = (sp.category || "all").trim();
  const page = Math.max(1, Number(sp.page || 1));

  const [data, shell] = await Promise.all([
    getBlogListingData({ q, category, page, limit: 9 }),
    getSiteShellData(),
  ]);
  const { siteUrl } = getEnv();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: appLocale === "bn" ? "হোম" : "Home", url: `${siteUrl}/${appLocale}` },
    { name: appLocale === "bn" ? "ব্লগ" : "Blog", url: `${siteUrl}/${appLocale}/blog` },
  ]);

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Page Hero Banner in Blue & White Brand Identity */}
      <section className="border-b border-[#E2E8F0] bg-gradient-to-br from-[#062B5B] via-[#062B5B] to-[#0057D9] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-blue-200">
            <Link href={`/${appLocale}`} className="hover:text-white">
              {appLocale === "bn" ? "হোম" : "Home"}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-70" />
            <span className="text-white">{appLocale === "bn" ? "ব্লগ" : "Blog"}</span>
          </nav>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-100">
            <BookOpen className="h-3.5 w-3.5" />
            <span>
              {shell.settings?.companyName?.[appLocale] || "Shukran Air International & SEPARA Overseas"}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {appLocale === "bn" ? "ভ্রমণ ব্লগ ও দিকনির্দেশনা" : "Travel Blog & Insights"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
            {appLocale === "bn"
              ? "হজ, ওমরাহ, ভিসা ডকুমেন্ট যাচাই, আন্তর্জাতিক ফ্লাইট টিপস ও ভ্রমণ গন্তব্য সম্পর্কে অভিজ্ঞ পরামর্শ।"
              : "Trusted travel preparation guides for Hajj pilgrims, Umrah families, overseas job applicants, and international travelers."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <BlogListingClient
          locale={appLocale}
          initialBlogs={data.blogs || []}
          initialTotal={data.total || 0}
          initialPage={data.page || 1}
          initialTotalPages={data.totalPages || 1}
          initialFeatured={data.featuredBlogs || []}
          categories={data.categories || []}
          initialQuery={q}
          initialCategory={category}
        />
      </div>
    </div>
  );
}
