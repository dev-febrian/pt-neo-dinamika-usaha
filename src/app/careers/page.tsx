import React from "react";
import { getSiteSettings, listJobs } from "@/lib/data-store";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CareersClient } from "@/components/careers/CareersClient";
import { FloatingDispatchWidget } from "@/components/motion/FloatingDispatchWidget";

export const dynamic = "force-dynamic";

export default async function CareersPage(props: {
  searchParams: Promise<{ job?: string }>;
}) {
  const [{ data: settings }, jobs, searchParams] = await Promise.all([
    getSiteSettings(),
    listJobs({ publicOnly: true }),
    props.searchParams,
  ]);

  return (
    <>
      <SiteHeader settings={settings} openJobsCount={jobs.length} />
      <main id="main-content" className="min-h-screen bg-[#F4F7FB]">
        <CareersClient
          companyName={settings.companyName}
          emailMarketing={settings.emailMarketing}
          careersEnabled={settings.careersEnabled}
          jobs={jobs}
          initialSlug={searchParams.job}
        />
      </main>
      <SiteFooter settings={settings} />
      <FloatingDispatchWidget settings={settings} />
    </>
  );
}
