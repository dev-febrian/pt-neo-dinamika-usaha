"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Clock } from "lucide-react";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import {
  formatArticleDate,
  getPublishedArticlesOrdered,
} from "@/lib/blog-articles";
import { useBlogArticles } from "@/lib/blog-articles-store";
import { useLocale } from "@/lib/i18n";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MAX_HOMEPAGE_ARTICLES = 6;

/**
 * Section #articles — Editorial Featured + Compact Side List (max 6 items on Homepage).
 * Pure corporate information & maritime insights linking to dedicated /blog & /blog/[slug] pages.
 */
export function ArticlesSection() {
  const { locale } = useLocale();
  const allArticles = useBlogArticles();

  const visibleArticles = getPublishedArticlesOrdered(allArticles).slice(
    0,
    MAX_HOMEPAGE_ARTICLES
  );

  if (visibleArticles.length === 0) {
    return null;
  }

  const [featuredArticle, ...sideArticles] = visibleArticles;

  return (
    <section
      id="articles"
      className="border-b border-slate-200/80 bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Header Bar: Left Heading + Right View All CTA */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
              {locale === "id" ? "Artikel & Informasi" : "Articles & Insights"}
            </p>
            <WordRevealHeading
              key={`art-${locale}`}
              as="h2"
              text={locale === "id" ? "Artikel Terkini" : "Latest Articles"}
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl"
            />
          </div>

          <Link
            href="/articles"
            className="ndu-gradient-primary btn-light-sweep group hidden items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#0B2C5F]/15 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 sm:inline-flex"
          >
            <span>{locale === "id" ? "Lihat Semua Artikel" : "View All Articles"}</span>
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Asymmetric Editorial Grid: 1 Featured Left + Up to 5 Compact Rows Right */}
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Featured Article (Left 7 Columns) */}
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.8, ease: EXECUTIVE_EASE }}
            className="lg:col-span-7"
          >
            <Link
              href={`/articles/${featuredArticle.slug}`}
              className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] focus-visible:ring-offset-4"
            >
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F4F7FB]">
                <img
                  src={featuredArticle.coverImage}
                  alt={featuredArticle.title[locale]}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <time
                    dateTime={featuredArticle.publishedAt}
                    className="tabular-nums font-semibold text-slate-500"
                  >
                    {formatArticleDate(featuredArticle.publishedAt, locale, true)}
                  </time>
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-slate-300" />
                  <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                    <Clock aria-hidden="true" className="h-3.5 w-3.5 text-[#22A7E0]" />
                    {featuredArticle.readTimeMinutes}{" "}
                    {locale === "id" ? "menit baca" : "min read"}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-extrabold leading-snug tracking-tight text-[#0B2C5F] transition-colors duration-300 group-hover:text-[#0D62B2] sm:text-2xl lg:text-[26px]">
                  {featuredArticle.title[locale]}
                </h3>

                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  {featuredArticle.excerpt[locale]}
                </p>

                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0D62B2] transition-colors group-hover:text-[#0B2C5F]">
                  <span>{locale === "id" ? "Baca selengkapnya" : "Read article"}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          </motion.article>

          {/* Compact Vertical Article Feed (Right 5 Columns — up to 5 items) */}
          <div className="divide-y divide-slate-200/80 border-t border-slate-200/80 pt-2 lg:col-span-5 lg:border-t-0 lg:pt-0">
            {sideArticles.map((article, idx) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.65,
                  delay: 0.06 + idx * 0.06,
                  ease: EXECUTIVE_EASE,
                }}
                className="py-3.5 first:pt-0 last:pb-0"
              >
                <Link
                  href={`/articles/${article.slug}`}
                  className="group -mx-2.5 flex items-start gap-4 rounded-2xl p-2.5 transition-colors duration-300 hover:bg-[#F6FAFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                >
                  <div className="w-28 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-[#F4F7FB] sm:w-36">
                    <img
                      src={article.coverImage}
                      alt={article.title[locale]}
                      loading="lazy"
                      className="aspect-[16/11] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <time
                      dateTime={article.publishedAt}
                      className="tabular-nums block text-[11px] font-semibold text-slate-500"
                    >
                      {formatArticleDate(article.publishedAt, locale, true)}
                    </time>

                    <h3 className="mt-1 line-clamp-2 text-sm font-extrabold leading-snug text-[#0B2C5F] transition-colors duration-200 group-hover:text-[#0D62B2] sm:text-[15px]">
                      {article.title[locale]}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                      {article.excerpt[locale]}
                    </p>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Mobile Bottom View All CTA */}
        <div className="mt-8 sm:hidden">
          <Link
            href="/articles"
            className="ndu-gradient-primary btn-light-sweep inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#0B2C5F]/15 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0]"
          >
            <span>{locale === "id" ? "Lihat Semua Artikel" : "View All Articles"}</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
