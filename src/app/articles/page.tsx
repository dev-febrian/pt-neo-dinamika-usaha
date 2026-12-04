import React from "react";
import type { Metadata } from "next";
import { getSiteSettings, listJobs } from "@/lib/data-store";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ArticlesIndexClient } from "@/components/articles/ArticlesIndexClient";
import { FloatingDispatchWidget } from "@/components/motion/FloatingDispatchWidget";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Artikel & Wawasan Maritim — PT. Neo Dinamika Usaha",
  description:
    "Kumpulan artikel dan informasi teknis seputar inspeksi maritim, survei draft, bunker survey, pengawasan bongkar muat, lashing kargo, dan produk baja dari PT. Neo Dinamika Usaha.",
};

export default async function ArticlesIndexPage() {
  const [{ data: settings }, jobs] = await Promise.all([
    getSiteSettings(),
    listJobs({ publicOnly: true }),
  ]);

  return (
    <>
      <SiteHeader settings={settings} openJobsCount={jobs.length} />
      <main id="main-content">
        <ArticlesIndexClient companyName={settings.companyName} />
      </main>
      <SiteFooter settings={settings} />
      <FloatingDispatchWidget settings={settings} />
    </>
  );
}
