"use client";

import { useEffect, useState } from "react";
import { DEFAULT_BLOG_ARTICLES, type BlogArticle } from "@/lib/blog-articles";

const STORAGE_KEY = "ndu_blog_articles_catalog_v1";
const SYNC_EVENT = "ndu-blog-articles-updated";

export function getDefaultBlogArticles(): BlogArticle[] {
  return DEFAULT_BLOG_ARTICLES.map((article) => ({
    ...article,
    title: { ...article.title },
    excerpt: { ...article.excerpt },
    content: {
      id: article.content.id.map((sec) => ({
        ...sec,
        paragraphs: sec.paragraphs ? [...sec.paragraphs] : undefined,
        items: sec.items ? sec.items.map((it) => ({ ...it })) : undefined,
      })),
      en: article.content.en.map((sec) => ({
        ...sec,
        paragraphs: sec.paragraphs ? [...sec.paragraphs] : undefined,
        items: sec.items ? sec.items.map((it) => ({ ...it })) : undefined,
      })),
    },
  }));
}

export function loadBlogArticles(): BlogArticle[] {
  if (typeof window === "undefined") return getDefaultBlogArticles();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultBlogArticles();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return getDefaultBlogArticles();
    }
    const clean = parsed.filter(
      (item): item is BlogArticle =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as BlogArticle).id === "string" &&
        typeof (item as BlogArticle).slug === "string" &&
        typeof (item as BlogArticle).title?.id === "string" &&
        typeof (item as BlogArticle).title?.en === "string"
    );
    return clean.length > 0 ? clean : getDefaultBlogArticles();
  } catch {
    return getDefaultBlogArticles();
  }
}

export function saveBlogArticles(articles: BlogArticle[]): BlogArticle[] {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
      window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }
  return articles;
}

export function resetBlogArticles(): BlogArticle[] {
  const defaults = getDefaultBlogArticles();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
  return defaults;
}

/**
 * React hook keeping Homepage #articles, /blog index, /blog/[slug] reader,
 * and Admin Dashboard Articles CMS automatically synchronized.
 */
export function useBlogArticles(): BlogArticle[] {
  const [articles, setArticles] = useState<BlogArticle[]>(() => getDefaultBlogArticles());

  useEffect(() => {
    const sync = () => setArticles(loadBlogArticles());
    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return articles;
}
