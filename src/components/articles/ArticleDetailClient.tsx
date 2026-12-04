"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Link2,
  ListOrdered,
  Share2,
  ShieldCheck,
  User,
} from "lucide-react";
import {
  formatArticleDate,
  getPublishedArticlesOrdered,
  type BlogArticle,
} from "@/lib/blog-articles";
import { useBlogArticles } from "@/lib/blog-articles-store";
import { useLocale } from "@/lib/i18n";

interface ArticleDetailClientProps {
  slug: string;
  companyName: string;
  tagline: string;
  serverArticle: BlogArticle | null;
}

export function ArticleDetailClient({
  slug,
  companyName,
  tagline,
  serverArticle,
}: ArticleDetailClientProps) {
  const { locale } = useLocale();
  const allArticles = useBlogArticles();
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const publishedList = useMemo(
    () => getPublishedArticlesOrdered(allArticles),
    [allArticles]
  );

  const article = useMemo(() => {
    const fromStore = allArticles.find((a) => a.slug === slug);
    return fromStore ?? serverArticle;
  }, [allArticles, slug, serverArticle]);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      if (total <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!article) {
    return (
      <div className="min-h-[70vh] bg-[#F4F7FB] px-4 pb-20 pt-36">
        <div className="mx-auto max-w-xl rounded-3xl border border-slate-200/90 bg-white p-10 text-center shadow-xs">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
            404 · {locale === "id" ? "Artikel" : "Article"}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#0B2C5F]">
            {locale === "id" ? "Artikel Tidak Ditemukan" : "Article Not Found"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {locale === "id"
              ? "Artikel yang Anda cari mungkin telah dipindahkan atau dihapus."
              : "The article you are looking for may have been moved or removed."}
          </p>
          <Link
            href="/articles"
            className="ndu-gradient-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            {locale === "id" ? "Kembali ke Daftar Artikel" : "Back to All Articles"}
          </Link>
        </div>
      </div>
    );
  }

  const sections = article.content[locale];
  const tocItems = sections
    .map((sec, index) => ({
      id: `section-${index + 1}`,
      heading: sec.heading ?? "",
    }))
    .filter((item) => item.heading.length > 0);

  const currentIdx = publishedList.findIndex((a) => a.slug === article.slug);
  const prevArticle = currentIdx > 0 ? publishedList[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < publishedList.length - 1
      ? publishedList[currentIdx + 1]
      : null;

  const relatedArticles = publishedList
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  async function handleCopyLink() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  function handleShareWhatsApp() {
    if (typeof window === "undefined" || !article) return;
    const text = `${article.title[locale]} — ${companyName}\n${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {/* Top Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-[#0B2C5F] via-[#0D62B2] to-[#22A7E0] transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* Editorial Article Header */}
      <header className="border-b border-slate-200/80 bg-white pb-10 pt-28 sm:pt-32 lg:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500"
            >
              <Link
                href="/"
                className="transition-colors hover:text-[#0D62B2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                {locale === "id" ? "Beranda" : "Home"}
              </Link>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
              <Link
                href="/articles"
                className="text-[#0B2C5F] transition-colors hover:text-[#0D62B2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                {locale === "id" ? "Artikel" : "Articles"}
              </Link>
            </nav>

            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D62B2] transition-colors hover:text-[#0B2C5F]"
            >
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              {locale === "id" ? "Semua Artikel" : "All Articles"}
            </Link>
          </div>

          <div className="mt-6">
            <h1 className="max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-[#0B2C5F] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              {article.title[locale]}
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {article.excerpt[locale]}
            </p>
          </div>

          {/* Metadata & Share Row */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5 text-[#0B2C5F]">
                <User aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                {article.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                <time dateTime={article.publishedAt}>
                  {formatArticleDate(article.publishedAt, locale)}
                </time>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="h-4 w-4 text-[#22A7E0]" />
                {article.readTimeMinutes}{" "}
                {locale === "id" ? "menit baca" : "min read"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B2C5F] transition hover:border-[#0D62B2]/40 hover:bg-[#F6FAFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                {copied ? (
                  <>
                    <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">
                      {locale === "id" ? "Tautan Disalin" : "Link Copied"}
                    </span>
                  </>
                ) : (
                  <>
                    <Link2 aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                    <span>{locale === "id" ? "Salin Tautan" : "Copy Link"}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B2C5F] transition hover:border-[#0D62B2]/40 hover:bg-[#F6FAFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                <Share2 aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                <span>{locale === "id" ? "Bagikan" : "Share"}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content + Editorial Sidebar */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Clean Full-Width Cover Photo (Zero caption under image) */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_18px_46px_-26px_rgba(11,44,95,0.2)]">
          <img
            src={article.coverImage}
            alt={article.title[locale]}
            className="max-h-[480px] w-full object-cover"
          />
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Article Body (Primary Expansive Reading Surface) */}
          <article className="w-full min-w-0 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-10 lg:p-12">
            <div className="w-full space-y-9">
              {sections.map((section, secIdx) => {
                const sectionId = `section-${secIdx + 1}`;
                return (
                  <section
                    key={sectionId}
                    id={sectionId}
                    className="scroll-mt-28 space-y-4"
                  >
                    {section.heading && (
                      <h2 className="text-2xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-[26px]">
                        {section.heading}
                      </h2>
                    )}

                    {section.paragraphs &&
                      section.paragraphs.map((paragraph, pIdx) => (
                        <p
                          key={`${sectionId}-p-${pIdx}`}
                          className="text-base leading-[1.85] text-slate-700 sm:text-[17px]"
                        >
                          {paragraph}
                        </p>
                      ))}

                    {section.items && section.items.length > 0 && (
                      <ol className="space-y-4 pt-1">
                        {section.items.map((item, itemIdx) => (
                          <li
                            key={`${sectionId}-item-${itemIdx}`}
                            className="rounded-2xl border border-slate-200/80 bg-[#F8FBFF] p-5 sm:p-6 transition-colors hover:border-[#0D62B2]/30"
                          >
                            <div className="flex items-start gap-4">
                              <span className="tabular-nums mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B2C5F] text-xs font-extrabold text-white">
                                {String(itemIdx + 1).padStart(2, "0")}
                              </span>
                              <div className="min-w-0 flex-1">
                                <h3 className="text-base font-extrabold leading-snug text-[#0B2C5F] sm:text-[17px]">
                                  {item.title}
                                </h3>
                                {item.body && (
                                  <p className="mt-2 text-[15px] leading-[1.8] text-slate-700 sm:text-base">
                                    {item.body}
                                  </p>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>
                );
              })}
            </div>
          </article>

          {/* Sticky Right Editorial Sidebar (Compact 300px–320px Rail) */}
          <aside className="w-full min-w-0 space-y-5 lg:sticky lg:top-28">
            {tocItems.length > 0 && (
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <ListOrdered aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                  <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0B2C5F]">
                    {locale === "id" ? "Daftar Isi" : "Table of Contents"}
                  </h2>
                </div>
                <nav
                  aria-label={locale === "id" ? "Daftar isi artikel" : "Article contents"}
                  className="mt-3 space-y-1.5"
                >
                  {tocItems.map((item, idx) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="flex items-start gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#F4F8FD] hover:text-[#0B2C5F]"
                    >
                      <span className="tabular-nums text-[11px] font-bold text-[#0D62B2]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="leading-snug">{item.heading}</span>
                    </a>
                  ))}
                </nav>
              </div>
            )}

            {/* Pure Company Information Card (No Survey CTA) */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FA] text-[#0D62B2]">
                  <Building2 aria-hidden="true" className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#0D62B2]">
                    {locale === "id" ? "Tentang Penerbit" : "Published By"}
                  </p>
                  <p className="truncate text-sm font-extrabold text-[#0B2C5F]">
                    {companyName}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                &ldquo;{tagline}&rdquo; —{" "}
                {locale === "id"
                  ? "Perusahaan surveyor independen Indonesia yang bergerak di bidang inspeksi, konsultasi teknis, dan analisis laboratorium."
                  : "Indonesian independent surveyor entity specializing in inspection, technical consulting, and laboratory analysis."}
              </p>

              <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#F4F7FB] px-3 py-1 text-[11px] font-bold text-[#0B2C5F]">
                <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                KAN · ISO 9001:2015 · UKAS
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Link
                  href="/#about"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B2C5F] transition hover:border-[#0D62B2]/40 hover:bg-[#F6FAFF]"
                >
                  {locale === "id" ? "Profil Perusahaan" : "Company Profile"}
                </Link>
                <Link
                  href="/articles"
                  className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FA] px-3.5 py-1.5 text-xs font-bold text-[#0D62B2] transition hover:bg-[#0D62B2] hover:text-white"
                >
                  {locale === "id" ? "Semua Artikel" : "All Articles"}
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Previous / Next Navigation */}
        {(prevArticle || nextArticle) && (
          <nav
            aria-label={locale === "id" ? "Navigasi artikel" : "Article navigation"}
            className="mt-10 grid gap-4 sm:grid-cols-2"
          >
            {prevArticle ? (
              <Link
                href={`/articles/${prevArticle.slug}`}
                className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-[#0D62B2]/40 hover:bg-[#F8FBFF]"
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                  {locale === "id" ? "Artikel Sebelumnya" : "Previous Article"}
                </span>
                <p className="mt-2 line-clamp-2 text-sm font-extrabold text-[#0B2C5F] transition-colors group-hover:text-[#0D62B2]">
                  {prevArticle.title[locale]}
                </p>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextArticle && (
              <Link
                href={`/articles/${nextArticle.slug}`}
                className="group rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition hover:border-[#0D62B2]/40 hover:bg-[#F8FBFF] sm:text-right"
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {locale === "id" ? "Artikel Berikutnya" : "Next Article"}
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                </span>
                <p className="mt-2 line-clamp-2 text-sm font-extrabold text-[#0B2C5F] transition-colors group-hover:text-[#0D62B2]">
                  {nextArticle.title[locale]}
                </p>
              </Link>
            )}
          </nav>
        )}

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-14 border-t border-slate-200/80 pt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
                  {locale === "id" ? "Bacaan Lainnya" : "More Reading"}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B2C5F]">
                  {locale === "id" ? "Artikel Terkait" : "Related Articles"}
                </h2>
              </div>
              <Link
                href="/articles"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0D62B2] transition hover:text-[#0B2C5F]"
              >
                {locale === "id" ? "Lihat Semua" : "View All"}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/articles/${rel.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0D62B2]/35"
                >
                  <div className="overflow-hidden bg-[#EBF3FA]">
                    <img
                      src={rel.coverImage}
                      alt={rel.title[locale]}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <time
                        dateTime={rel.publishedAt}
                        className="tabular-nums block text-[11px] font-semibold text-slate-500"
                      >
                        {formatArticleDate(rel.publishedAt, locale)}
                      </time>
                      <h3 className="mt-2 line-clamp-2 text-base font-extrabold leading-snug text-[#0B2C5F] transition-colors group-hover:text-[#0D62B2]">
                        {rel.title[locale]}
                      </h3>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0D62B2]">
                      {locale === "id" ? "Baca artikel" : "Read article"}
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
