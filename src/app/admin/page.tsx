import React from "react";
import { redirect } from "next/navigation";
import {
  getSiteSettings,
  listAiChatLogs,
  listAiKnowledge,
  listApplications,
  listAuditLogs,
  listCertificates,
  listInquiries,
  listJobs,
} from "@/lib/data-store";
import { getCurrentAdminSession } from "@/lib/security/session";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentAdminSession();
  if (!user) {
    redirect("/admin/login");
  }

  const [
    settingsResult,
    jobs,
    applications,
    inquiries,
    certificates,
    aiKnowledge,
    aiChatLogs,
    auditLogs,
  ] = await Promise.all([
    getSiteSettings(),
    listJobs({ publicOnly: false }),
    listApplications(),
    listInquiries(),
    listCertificates(),
    listAiKnowledge(false),
    listAiChatLogs(100),
    user.role === "SUPER_ADMIN" ? listAuditLogs(50) : Promise.resolve([]),
  ]);

  return (
    <AdminDashboardClient
      user={user}
      storageMode={settingsResult.storageMode}
      initialSettings={settingsResult.data}
      initialJobs={jobs}
      initialApplications={applications}
      initialInquiries={inquiries}
      initialCertificates={certificates}
      initialAiKnowledge={aiKnowledge}
      initialAiChatLogs={aiChatLogs}
      initialAuditLogs={auditLogs}
    />
  );
}
