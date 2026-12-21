import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  ListTree,
  MessageCircle,
  Tag,
  User,
} from "lucide-react";
import { getBlogDetailData, getSiteShellData } from "@/lib/public-data";
import { getEnv } from "@/lib/env";
import { buildTocAndContentHtml, sanitizeBlogHtml } from "@/lib/blog-utils";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { buildWhatsAppUrl, formatDate, localizeField, type AppLocale } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { BlogShareActions } from "@/components/blog/BlogShareActions";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;
  const detail = await getBlogDetailData(slug);

  if (!detail?.blog) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { blog } = detail;
  const { siteUrl, siteName } = getEnv();
  const title = localizeField(blog.seoMetaTitle, appLocale, localizeField(blog.title, appLocale));
  const description = localizeField(
    blog.seoMetaDescription,
    appLocale,
    localizeField(blog.shortDescription, appLocale)
  );
  const canonical = `${siteUrl}/${appLocale}/blog/${blog.slug}`;
  const rawOg = blog.ogImage || blog.featuredImage || "/images/demo/hero-tours.webp";
  const ogImg = rawOg.startsWith("http") ? rawOg : `${siteUrl}${rawOg}`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${siteUrl}/en/blog/${blog.slug}`,
        bn: `${siteUrl}/bn/blog/${blog.slug}`,
        "x-default": `${siteUrl}/en/blog/${blog.slug}`,
      },
    },
    openGraph: {
      type: "article",
      locale: appLocale === "bn" ? "bn_BD" : "en_US",
      url: canonical,
      siteName,
      title,
      description,
      publishedTime: blog.publishedAt,
      authors: [blog.authorName],
      images: [{ url: ogImg }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const appLocale = (locale === "bn" ? "bn" : "en") as AppLocale;

  const [detail, shell] = await Promise.all([
    getBlogDetailData(slug),
    getSiteShellData(),
  ]);

  if (!detail?.blog) {
    notFound();
  }

  const { blog, related } = detail;
  const { siteUrl } = getEnv();

  const title = localizeField(blog.title, appLocale);
  const shortDesc = localizeField(blog.shortDescription, appLocale);
  const catName = localizeField(blog.categoryName, appLocale, blog.categorySlug);
  const imageAlt = localizeField(blog.imageAlt, appLocale, title);

  const rawBody = localizeField(blog.contentHtml, appLocale);
  const sanitized = sanitizeBlogHtml(rawBody);
  const { html: articleHtml, toc } = buildTocAndContentHtml(sanitized);

  const whatsappNumber = shell.settings?.whatsappNumber || "+8801805051199";
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    appLocale === "bn"
      ? `আসসালামু আলাইকুম, আমি আপনাদের "${title}" ব্লগটি পড়ে বিস্তারিত তথ্য জানতে চাচ্ছি।`
      : `Assalamu Alaikum, I read your article "${title}" and would like travel assistance.`
  );
  const articleUrl = `${siteUrl}/${appLocale}/blog/${blog.slug}`;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: appLocale === "bn" ? "হোম" : "Home", url: `${siteUrl}/${appLocale}` },
    { name: appLocale === "bn" ? "ব্লগ" : "Blog", url: `${siteUrl}/${appLocale}/blog` },
    { name: title, url: articleUrl },
  ]);

  const ogImg = blog.featuredImage
    ? blog.featuredImage.startsWith("http")
      ? blog.featuredImage
      : `${siteUrl}${blog.featuredImage}`
    : `${siteUrl}/images/demo/hero-tours.webp`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: shortDesc,
    image: [ogImg],
    datePublished: blog.publishedAt,
    dateModified: blog.updatedAt || blog.publishedAt,
    author: {
      "@type": "Person",
      name: blog.authorName || "Shukran & SEPARA Editorial Team",
    },
    publisher: {
      "@type": "Organization",
      name: "Shukran Air International & SEPARA Overseas",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/brand/shukran-separa-logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
  };

  return (
    <article className="bg-white py-10 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <div className="mx-auto max-w-5xl px-4">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#64748B]"
        >
          <Link href={`/${appLocale}`} className="hover:text-[#0057D9]">
            {appLocale === "bn" ? "হোম" : "Home"}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <Link href={`/${appLocale}/blog`} className="hover:text-[#0057D9]">
            {appLocale === "bn" ? "ব্লগ" : "Blog"}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <span className="line-clamp-1 text-[#062B5B]">{title}</span>
        </nav>

        <Link
          href={`/${appLocale}/blog`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0057D9] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{appLocale === "bn" ? "সব ব্লগে ফিরে যান" : "Back to Blogs"}</span>
        </Link>

        {/* Article Header */}
        <header className="mt-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue">{catName}</Badge>
            {blog.isFeatured && (
              <Badge variant="navy">{appLocale === "bn" ? "বিশেষ ব্লগ" : "Featured"}</Badge>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[#062B5B] sm:text-4xl">
            {title}
          </h1>

          {shortDesc && (
            <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
              {shortDesc}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[#E2E8F0] py-3.5 text-xs font-semibold text-[#64748B] sm:text-sm">
            <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
              <User className="h-4 w-4 text-[#0057D9]" />
              {blog.authorName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#0057D9]" />
              {formatDate(blog.publishedAt, appLocale)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#0057D9]" />
              {blog.readingTimeMinutes || 3} {appLocale === "bn" ? "মিনিট পাঠ" : "min read"}
            </span>
          </div>
        </header>

        {/* Featured Image */}
        <div className="relative mt-6 h-64 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#062B5B] sm:h-[420px]">
          <Image
            src={blog.featuredImage || "/images/demo/hero-tours.webp"}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            unoptimized
            className="object-cover"
          />
        </div>

        {/* Table of Contents (when headings exist) */}
        {toc.length >= 2 && (
          <aside
            aria-label="Table of Contents"
            className="mt-7 rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/65 p-5"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#062B5B]">
              <ListTree className="h-4 w-4 text-[#0057D9]" />
              <span>{appLocale === "bn" ? "বিষয়সূচি" : "Table of Contents"}</span>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              {toc.map((entry) => (
                <li key={entry.id} className={entry.level === 3 ? "pl-4" : ""}>
                  <a
                    href={`#${entry.id}`}
                    className="font-semibold text-[#0057D9] hover:text-[#062B5B] hover:underline"
                  >
                    {entry.text}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        {/* Sanitized Rich Article Body */}
        <div
          data-testid="blog-article-body"
          className="blog-prose mt-7 text-base"
          dangerouslySetInnerHTML={{ __html: articleHtml }}
        />

        {/* Tags & Social Sharing */}
        <div className="mt-10 space-y-5 border-t border-[#E2E8F0] pt-6">
          {blog.tags && blog.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Tag className="h-4 w-4 text-[#0057D9]" />
              {blog.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#0F172A]"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}

          <BlogShareActions title={title} url={articleUrl} locale={appLocale} />
        </div>

        {/* WhatsApp Inquiry Box */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#0057D9]/20 bg-[#EFF6FF] p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-extrabold text-[#062B5B]">
              {appLocale === "bn"
                ? "এই বিষয়ে ব্যক্তিগত পরামর্শ বা প্যাকেজ তথ্য চান?"
                : "Need Personalized Guidance or Package Support?"}
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              {appLocale === "bn"
                ? "হজ, ওমরাহ, ভিসা বা এয়ার টিকেট সংক্রান্ত যেকোনো প্রশ্নে সরাসরি আমাদের টিমের সাথে কথা বলুন।"
                : "Speak directly with the Shukran Air International & SEPARA Overseas advisory desk on WhatsApp."}
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#166534]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{appLocale === "bn" ? "হোয়াটসঅ্যাপে যোগাযোগ" : "WhatsApp Inquiry"}</span>
          </a>
        </div>

        {/* Related Blogs */}
        {related && related.length > 0 && (
          <section className="mt-14 border-t border-[#E2E8F0] pt-10">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#062B5B] sm:text-2xl">
                {appLocale === "bn" ? "সম্পর্কিত আর্টিকেলসমূহ" : "Related Travel Articles"}
              </h2>
              <Link
                href={`/${appLocale}/blog`}
                className="text-sm font-bold text-[#0057D9] hover:underline"
              >
                {appLocale === "bn" ? "সব ব্লগ দেখুন" : "View All"}
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => {
                const relTitle = localizeField(rel.title, appLocale);
                const relCat = localizeField(rel.categoryName, appLocale, rel.categorySlug);
                return (
                  <Link
                    key={rel._id}
                    href={`/${appLocale}/blog/${rel.slug}`}
                    className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#2563EB] hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full bg-slate-100">
                      <Image
                        src={rel.featuredImage || "/images/demo/hero-tours.webp"}
                        alt={relTitle}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        unoptimized
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <span className="text-[11px] font-bold uppercase text-[#0057D9]">
                        {relCat}
                      </span>
                      <h3 className="mt-1 line-clamp-2 text-base font-extrabold text-[#062B5B] group-hover:text-[#0057D9]">
                        {relTitle}
                      </h3>
                      <div className="mt-2 text-xs text-[#64748B]">
                        {formatDate(rel.publishedAt, appLocale)}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
