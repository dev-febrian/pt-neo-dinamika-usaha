import React from "react";
import type { Metadata } from "next";
import { getSiteSettings, listJobs } from "@/lib/data-store";
import { DEFAULT_BLOG_ARTICLES } from "@/lib/blog-articles";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ArticleDetailClient } from "@/components/articles/ArticleDetailClient";
import { FloatingDispatchWidget } from "@/components/motion/FloatingDispatchWidget";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const matched = DEFAULT_BLOG_ARTICLES.find((a) => a.slug === slug);
  if (!matched) {
    return {
      title: "Artikel — PT. Neo Dinamika Usaha",
      description: "Informasi dan artikel resmi PT. Neo Dinamika Usaha.",
    };
  }
  return {
    title: `${matched.title.id} — PT. Neo Dinamika Usaha`,
    description: matched.excerpt.id,
  };
}

export default async function ArticleDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const [{ data: settings }, jobs, params] = await Promise.all([
    getSiteSettings(),
    listJobs({ publicOnly: true }),
    props.params,
  ]);

  const serverArticle =
    DEFAULT_BLOG_ARTICLES.find((a) => a.slug === params.slug) ?? null;

  return (
    <>
      <SiteHeader settings={settings} openJobsCount={jobs.length} />
      <main id="main-content">
        <ArticleDetailClient
          slug={params.slug}
          companyName={settings.companyName}
          tagline={settings.tagline}
          serverArticle={serverArticle}
        />
      </main>
      <SiteFooter settings={settings} />
      <FloatingDispatchWidget settings={settings} />
    </>
  );
}
