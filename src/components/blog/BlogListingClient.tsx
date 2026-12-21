"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  Calendar,
  Clock,
  ArrowRight,
  Star,
  User,
  RotateCcw,
  AlertCircle,
  BookOpen,
} from "lucide-react";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { formatDate, localizeField, type AppLocale, type LocalizedText } from "@/lib/utils";

export interface PublicBlogCardDTO {
  _id: string;
  slug: string;
  title: LocalizedText;
  categorySlug: string;
  categoryName?: LocalizedText;
  featuredImage: string;
  imageAlt?: LocalizedText;
  shortDescription?: LocalizedText;
  authorName: string;
  publishedAt: string;
  isFeatured: boolean;
  readingTimeMinutes?: number;
}

export interface PublicBlogCategoryDTO {
  _id: string;
  slug: string;
  name: LocalizedText;
}

interface BlogListingClientProps {
  locale: AppLocale;
  initialBlogs: PublicBlogCardDTO[];
  initialTotal: number;
  initialPage: number;
  initialTotalPages: number;
  initialFeatured: PublicBlogCardDTO[];
  categories: PublicBlogCategoryDTO[];
  initialQuery: string;
  initialCategory: string;
}

export function BlogListingClient({
  locale,
  initialBlogs,
  initialTotal,
  initialPage,
  initialTotalPages,
  initialFeatured,
  categories,
  initialQuery,
  initialCategory,
}: BlogListingClientProps) {
  const router = useRouter();
  const [blogs, setBlogs] = useState<PublicBlogCardDTO[]>(initialBlogs);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [featuredBlogs, setFeaturedBlogs] = useState<PublicBlogCardDTO[]>(initialFeatured);

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(initialCategory || "all");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setBlogs(initialBlogs);
    setTotal(initialTotal);
    setPage(initialPage);
    setTotalPages(initialTotalPages);
    setFeaturedBlogs(initialFeatured);
    setSearchInput(initialQuery);
    setActiveQuery(initialQuery);
    setActiveCategory(initialCategory || "all");
  }, [
    initialBlogs,
    initialTotal,
    initialPage,
    initialTotalPages,
    initialFeatured,
    initialQuery,
    initialCategory,
  ]);

  const fetchFilteredBlogs = async (nextQ: string, nextCat: string, nextPage: number) => {
    setLoading(true);
    setErrorMsg(null);

    const sp = new URLSearchParams();
    if (nextQ.trim()) sp.set("q", nextQ.trim());
    if (nextCat && nextCat !== "all") sp.set("category", nextCat);
    if (nextPage > 1) sp.set("page", String(nextPage));

    const urlQuery = sp.toString();
    router.replace(`/${locale}/blog${urlQuery ? `?${urlQuery}` : ""}`, { scroll: false });

    try {
      sp.set("limit", "9");
      const res = await fetch(`/api/public/blogs?${sp.toString()}`);
      if (!res.ok) throw new Error("Unable to fetch articles right now.");
      const data = await res.json();
      setBlogs(data.blogs || []);
      setTotal(data.total || 0);
      setPage(data.page || 1);
      setTotalPages(data.totalPages || 1);
      setFeaturedBlogs(data.featuredBlogs || []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : locale === "bn"
            ? "ব্লগ লোড করা যায়নি। পুনরায় চেষ্টা করুন।"
            : "Unable to load blogs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(searchInput.trim());
    void fetchFilteredBlogs(searchInput.trim(), activeCategory, 1);
  };

  const handleCategorySelect = (catSlug: string) => {
    setActiveCategory(catSlug);
    void fetchFilteredBlogs(activeQuery, catSlug, 1);
  };

  const handleReset = () => {
    setSearchInput("");
    setActiveQuery("");
    setActiveCategory("all");
    void fetchFilteredBlogs("", "all", 1);
  };

  const showFeaturedSection =
    featuredBlogs.length > 0 && !activeQuery && activeCategory === "all" && page === 1;

  return (
    <div className="space-y-12">
      {/* Featured Blog Highlight Section */}
      {showFeaturedSection && (
        <section aria-label="Featured Blogs" className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0057D9]">
                <Star className="h-4 w-4 fill-[#0057D9]" />
              </span>
              <h2 className="text-xl font-extrabold text-[#062B5B] sm:text-2xl">
                {locale === "bn" ? "নির্বাচিত বিশেষ ব্লগ" : "Featured Insights"}
              </h2>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {featuredBlogs.map((item) => {
              const title = localizeField(item.title, locale);
              const desc = localizeField(item.shortDescription, locale);
              const catName = localizeField(item.categoryName, locale, item.categorySlug);
              const alt = localizeField(item.imageAlt, locale, title);

              return (
                <article
                  key={item._id}
                  data-testid={`featured-blog-${item.slug}`}
                  className="group grid overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#2563EB] hover:shadow-lg sm:grid-cols-5"
                >
                  <Link
                    href={`/${locale}/blog/${item.slug}`}
                    className="relative min-h-[210px] overflow-hidden bg-slate-100 sm:col-span-2"
                  >
                    <Image
                      src={item.featuredImage || "/images/demo/hero-tours.webp"}
                      alt={alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 280px"
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-col justify-between p-5 sm:col-span-3 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="blue">{catName}</Badge>
                        <Badge variant="navy">
                          {locale === "bn" ? "বিশেষ" : "Featured"}
                        </Badge>
                      </div>
                      <Link href={`/${locale}/blog/${item.slug}`}>
                        <h3 className="mt-3 line-clamp-2 text-lg font-extrabold text-[#062B5B] group-hover:text-[#0057D9] sm:text-xl">
                          {title}
                        </h3>
                      </Link>
                      {desc && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#64748B]">
                          {desc}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3.5 text-xs text-[#64748B]">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#0057D9]" />
                          {formatDate(item.publishedAt, locale)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#0057D9]" />
                          {item.readingTimeMinutes || 3} {locale === "bn" ? "মিনিট পাঠ" : "min read"}
                        </span>
                      </div>
                      <Link
                        href={`/${locale}/blog/${item.slug}`}
                        className="inline-flex items-center gap-1 font-bold text-[#0057D9] hover:text-[#062B5B]"
                      >
                        <span>{locale === "bn" ? "বিস্তারিত পড়ুন" : "Read More"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Dynamic Category Filtering Bar */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-[#EFF6FF]/60 p-4 sm:p-6">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              data-testid="blog-search-input"
              placeholder={
                locale === "bn"
                  ? "হজ, ওমরাহ, ভিসা, এয়ার টিকেট বা ট্যুর বিষয়ক ব্লগ খুঁজুন..."
                  : "Search articles on Hajj, Umrah, visa checklist, airfares, or tours..."
              }
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" data-testid="blog-search-submit">
              <Search className="h-4 w-4" />
              <span>{locale === "bn" ? "খুঁজুন" : "Search"}</span>
            </Button>
            {(activeQuery || activeCategory !== "all") && (
              <Button type="button" variant="outline" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" />
                <span>{locale === "bn" ? "রিসেট" : "Reset"}</span>
              </Button>
            )}
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="tablist" aria-label="Blog Categories">
          <button
            type="button"
            onClick={() => handleCategorySelect("all")}
            data-testid="blog-category-all"
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              activeCategory === "all"
                ? "bg-[#0057D9] text-white shadow-xs"
                : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0057D9] hover:text-[#0057D9]"
            }`}
          >
            {locale === "bn" ? "সবগুলো" : "All Topics"}
          </button>

          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => handleCategorySelect(cat.slug)}
              data-testid={`blog-category-${cat.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeCategory === cat.slug
                  ? "bg-[#0057D9] text-white shadow-xs"
                  : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0057D9] hover:text-[#0057D9]"
              }`}
            >
              {localizeField(cat.name, locale)}
            </button>
          ))}
        </div>
      </section>

      {/* Main Blog Grid Section */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-[#062B5B] sm:text-2xl">
            {activeCategory !== "all"
              ? localizeField(
                  categories.find((c) => c.slug === activeCategory)?.name,
                  locale,
                  activeCategory
                )
              : locale === "bn"
                ? "সকল আর্টিকেল"
                : "Latest Travel Articles"}
          </h2>
          <span className="text-xs font-semibold text-[#64748B]">
            {total} {locale === "bn" ? "টি আর্টিকেল পাওয়া গেছে" : "article(s) found"}
          </span>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 animate-pulse rounded-2xl border border-[#E2E8F0] bg-slate-50"
              />
            ))}
          </div>
        ) : errorMsg ? (
          /* Error State */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 p-10 text-center">
            <AlertCircle className="h-9 w-9 text-red-600" />
            <p className="mt-3 text-sm font-bold text-red-800">{errorMsg}</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void fetchFilteredBlogs(activeQuery, activeCategory, page)}
              className="mt-4"
            >
              {locale === "bn" ? "আবার চেষ্টা করুন" : "Retry"}
            </Button>
          </div>
        ) : blogs.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E2E8F0] bg-[#EFF6FF]/35 p-12 text-center">
            <BookOpen className="h-10 w-10 text-[#0057D9]" />
            <h3 className="mt-3 text-lg font-extrabold text-[#062B5B]">
              {locale === "bn" ? "কোনো ব্লগ পাওয়া যায়নি" : "No Matching Articles Found"}
            </h3>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              {locale === "bn"
                ? "আপনার অনুসন্ধান বা ক্যাটাগরি ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।"
                : "Try another keyword or clear your selected category filter to view all published travel guides."}
            </p>
            <Button type="button" onClick={handleReset} className="mt-5">
              <RotateCcw className="h-4 w-4" />
              <span>{locale === "bn" ? "সব ব্লগ দেখুন" : "Show All Blogs"}</span>
            </Button>
          </div>
        ) : (
          /* Responsive 3-Col Desktop / 2-Col Tablet / 1-Col Mobile Grid */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="blog-grid">
            {blogs.map((blog) => {
              const title = localizeField(blog.title, locale);
              const desc = localizeField(blog.shortDescription, locale);
              const catName = localizeField(blog.categoryName, locale, blog.categorySlug);
              const alt = localizeField(blog.imageAlt, locale, title);

              return (
                <article
                  key={blog._id}
                  data-testid={`blog-card-${blog.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#2563EB] hover:shadow-lg"
                >
                  <Link
                    href={`/${locale}/blog/${blog.slug}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100"
                  >
                    <Image
                      src={blog.featuredImage || "/images/demo/hero-tours.webp"}
                      alt={alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#0057D9] shadow-xs">
                      {catName}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#0057D9]" />
                          {formatDate(blog.publishedAt, locale)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#0057D9]" />
                          {blog.readingTimeMinutes || 3} {locale === "bn" ? "মিনিট" : "min read"}
                        </span>
                      </div>

                      <Link href={`/${locale}/blog/${blog.slug}`}>
                        <h3 className="mt-2.5 line-clamp-2 text-lg font-extrabold leading-snug text-[#062B5B] group-hover:text-[#0057D9]">
                          {title}
                        </h3>
                      </Link>

                      {desc && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#64748B]">
                          {desc}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                        <User className="h-3.5 w-3.5 text-[#0057D9]" />
                        <span className="line-clamp-1 max-w-[140px]">{blog.authorName}</span>
                      </span>

                      <Link
                        href={`/${locale}/blog/${blog.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#0057D9] transition-colors group-hover:bg-[#0057D9] group-hover:text-white"
                      >
                        <span>{locale === "bn" ? "পড়ুন" : "Read More"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && !loading && !errorMsg && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={page <= 1}
              onClick={() => void fetchFilteredBlogs(activeQuery, activeCategory, page - 1)}
            >
              {locale === "bn" ? "পূর্ববর্তী" : "Previous"}
            </Button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => void fetchFilteredBlogs(activeQuery, activeCategory, pNum)}
                className={`h-10 min-w-[40px] rounded-xl px-3 text-sm font-bold transition-colors ${
                  pNum === page
                    ? "bg-[#0057D9] text-white"
                    : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#EFF6FF]"
                }`}
              >
                {pNum}
              </button>
            ))}
            <Button
              type="button"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => void fetchFilteredBlogs(activeQuery, activeCategory, page + 1)}
            >
              {locale === "bn" ? "পরবর্তী" : "Next"}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
