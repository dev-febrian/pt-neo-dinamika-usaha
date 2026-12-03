import React from "react";
import { getSiteSettings, listJobs } from "@/lib/data-store";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HomepageClient } from "@/components/home/HomepageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ data: settings }, publishedJobs] = await Promise.all([
    getSiteSettings(),
    listJobs({ publicOnly: true }),
  ]);

  if (settings.maintenanceMode) {
    return (
      <main className="ndu-hero-aurora flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="max-w-lg rounded-3xl bg-white p-10 shadow-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
            Scheduled Maintenance
          </p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#0B2C5F]">{settings.companyName}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Our digital portal is currently undergoing maintenance. For urgent 24/7 marine survey
            dispatch, please reach us at {settings.whatsappPrimary} or {settings.emailMarketing}.
          </p>
        </div>
      </main>
    );
  }

  return (
    <>
      <SiteHeader settings={settings} openJobsCount={publishedJobs.length} />
      <main id="main-content">
        <HomepageClient settings={settings} featuredJobs={publishedJobs} />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
