"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  FileText,
  RotateCcw,
  Search,
} from "lucide-react";
import {
  formatArticleDate,
  getPublishedArticlesOrdered,
} from "@/lib/blog-articles";
import { useBlogArticles } from "@/lib/blog-articles-store";
import { useLocale } from "@/lib/i18n";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ArticlesIndexClient({ companyName }: { companyName: string }) {
  const { locale } = useLocale();
  const allArticles = useBlogArticles();

  const [search, setSearch] = useState("");

  const publishedArticles = useMemo(
    () => getPublishedArticlesOrdered(allArticles),
    [allArticles]
  );

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedArticles.filter((article) => {
      if (!q) return true;
      return (
        article.title.id.toLowerCase().includes(q) ||
        article.title.en.toLowerCase().includes(q) ||
        article.excerpt.id.toLowerCase().includes(q) ||
        article.excerpt.en.toLowerCase().includes(q)
      );
    });
  }, [publishedArticles, search]);

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {/* Editorial Top Header */}
      <section className="border-b border-slate-200/80 bg-white pb-12 pt-28 sm:pt-32 lg:pb-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"
          >
            <Link
              href="/"
              className="transition-colors hover:text-[#0D62B2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
            >
              {locale === "id" ? "Beranda" : "Home"}
            </Link>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-[#0B2C5F]">
              {locale === "id" ? "Artikel & Informasi" : "Articles & Insights"}
            </span>
          </nav>

          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
                {companyName}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
                {locale === "id"
                  ? "Artikel & Wawasan Maritim"
                  : "Maritime Articles & Insights"}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {locale === "id"
                  ? "Kumpulan artikel informasi dan pengetahuan teknis seputar inspeksi maritim, keamanan kargo, standar operasional pelabuhan, dan pembaruan dari PT. Neo Dinamika Usaha."
                  : "Curated corporate articles and technical insights covering maritime inspection, cargo safety, port operational standards, and updates from PT. Neo Dinamika Usaha."}
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full lg:w-80">
              <label htmlFor="blog-search" className="sr-only">
                {locale === "id" ? "Cari artikel" : "Search articles"}
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="blog-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    locale === "id"
                      ? "Cari judul atau topik artikel..."
                      : "Search article title or topic..."
                  }
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                />
              </div>
            </div>
          </div>

          {/* Article Count Summary */}
          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="tabular-nums text-xs font-semibold text-slate-500">
              {locale === "id"
                ? `Menampilkan ${filteredArticles.length} dari ${publishedArticles.length} artikel`
                : `Showing ${filteredArticles.length} of ${publishedArticles.length} articles`}
            </p>
            {search.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-xs font-bold text-[#0D62B2] transition hover:text-[#0B2C5F]"
              >
                {locale === "id" ? "Hapus pencarian" : "Clear search"}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Articles Body */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {filteredArticles.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/90 bg-white px-6 py-16 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF3FA] text-[#0D62B2]">
              <FileText aria-hidden="true" className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-[#0B2C5F]">
              {locale === "id" ? "Artikel tidak ditemukan" : "No matching articles"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              {locale === "id"
                ? "Coba gunakan kata kunci pencarian lain untuk menemukan artikel yang Anda cari."
                : "Try another search keyword to find the article you are looking for."}
            </p>
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#0D62B2]/30 bg-[#EBF3FA] px-5 py-2 text-xs font-bold text-[#0B2C5F] transition hover:bg-[#0D62B2] hover:text-white"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              {locale === "id" ? "Tampilkan Semua Artikel" : "Reset Search"}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article, idx) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(idx * 0.06, 0.3),
                  ease: EXECUTIVE_EASE,
                }}
                className="h-full"
              >
                <Link
                  href={`/articles/${article.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_30px_-20px_rgba(11,44,95,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0D62B2]/35 hover:shadow-[0_20px_42px_-20px_rgba(11,44,95,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                >
                  <div className="overflow-hidden bg-[#EBF3FA]">
                    <img
                      src={article.coverImage}
                      alt={article.title[locale]}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <time
                        dateTime={article.publishedAt}
                        className="tabular-nums block text-xs font-semibold text-slate-500"
                      >
                        {formatArticleDate(article.publishedAt, locale)}
                      </time>

                      <h2 className="mt-2.5 line-clamp-2 text-lg font-extrabold leading-snug text-[#0B2C5F] transition-colors group-hover:text-[#0D62B2]">
                        {article.title[locale]}
                      </h2>

                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                        {article.excerpt[locale]}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                        <Clock aria-hidden="true" className="h-3.5 w-3.5 text-[#22A7E0]" />
                        {article.readTimeMinutes}{" "}
                        {locale === "id" ? "menit baca" : "min read"}
                      </span>

                      <span className="inline-flex items-center gap-1 font-bold text-[#0D62B2]">
                        {locale === "id" ? "Baca" : "Read"}
                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
