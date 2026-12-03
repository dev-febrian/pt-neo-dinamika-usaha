"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BadgeCheck,
  BookOpen,
  BotMessageSquare,
  Briefcase,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Save,
  Settings,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import type {
  AdminUserDTO,
  AiChatLogDTO,
  AiKnowledgeEntryDTO,
  ApplicationStatus,
  AuditLogDTO,
  CertificateStatus,
  EmploymentType,
  InquiryStatus,
  JobApplicationDTO,
  JobPostingDTO,
  JobStatus,
  SiteSettingDTO,
  SurveyCertificateDTO,
  SurveyInquiryDTO,
} from "@/lib/types";

interface AdminDashboardClientProps {
  user: AdminUserDTO;
  storageMode: "postgresql" | "dev-preview";
  initialSettings: SiteSettingDTO;
  initialJobs: JobPostingDTO[];
  initialApplications: JobApplicationDTO[];
  initialInquiries: SurveyInquiryDTO[];
  initialCertificates: SurveyCertificateDTO[];
  initialAiKnowledge: AiKnowledgeEntryDTO[];
  initialAiChatLogs: AiChatLogDTO[];
  initialAuditLogs: AuditLogDTO[];
}

type TabKey =
  | "overview"
  | "jobs"
  | "applicants"
  | "inquiries"
  | "certificates"
  | "ai"
  | "settings"
  | "audit";

export function AdminDashboardClient({
  user,
  storageMode,
  initialSettings,
  initialJobs,
  initialApplications,
  initialInquiries,
  initialCertificates,
  initialAiKnowledge,
  initialAiChatLogs,
  initialAuditLogs,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [jobs, setJobs] = useState<JobPostingDTO[]>(initialJobs);
  const [applications, setApplications] = useState<JobApplicationDTO[]>(initialApplications);
  const [inquiries, setInquiries] = useState<SurveyInquiryDTO[]>(initialInquiries);
  const [certificates, setCertificates] = useState<SurveyCertificateDTO[]>(initialCertificates);
  const [aiKnowledge, setAiKnowledge] = useState<AiKnowledgeEntryDTO[]>(initialAiKnowledge);
  const [aiChatLogs, setAiChatLogs] = useState<AiChatLogDTO[]>(initialAiChatLogs);
  const [aiLogFilter, setAiLogFilter] = useState<"unanswered" | "all">("unanswered");
  const [showKbForm, setShowKbForm] = useState(false);
  const [promotingLogId, setPromotingLogId] = useState<string | null>(null);
  const [kbForm, setKbForm] = useState({
    title: "",
    category: "Company Info",
    keywordsText: "",
    answerId: "",
    answerEn: "",
    isActive: true,
  });
  const [settings, setSettings] = useState<SiteSettingDTO>(initialSettings);
  const [auditLogs, setAuditLogs] = useState<AuditLogDTO[]>(initialAuditLogs);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [showCertForm, setShowCertForm] = useState(false);
  const [certForm, setCertForm] = useState({
    certificateNo: "",
    serviceType: "Marine Draft Survey",
    vesselOrBatch: "",
    commodity: "",
    portLocation: "",
    issuedDate: new Date().toISOString().slice(0, 10),
    status: "VALID" as CertificateStatus,
  });

  const [showJobForm, setShowJobForm] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: "",
    department: "Marine Operations",
    location: "Jakarta & Nationwide Ports",
    employmentType: "FULL_TIME" as EmploymentType,
    experienceLevel: "2–4 Years",
    salaryRange: "Competitive + Field Allowance",
    summary: "",
    responsibilitiesText: "",
    requirementsText: "",
    benefitsText: "BPJS Kesehatan & Ketenagakerjaan\nField Safety PPE & Offshore Allowance",
    status: "PUBLISHED" as JobStatus,
  });
  const [busy, setBusy] = useState(false);

  function notify(type: "success" | "error", message: string) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  }

  async function refreshAuditLogs() {
    if (user.role !== "SUPER_ADMIN") return;
    const res = await fetch("/api/audit-logs");
    if (res.ok) {
      const data = (await res.json()) as { logs: AuditLogDTO[] };
      setAuditLogs(data.logs);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  async function handleCreateJob(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const responsibilities = jobForm.responsibilitiesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const requirements = jobForm.requirementsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const benefits = jobForm.benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: jobForm.title,
          department: jobForm.department,
          location: jobForm.location,
          employmentType: jobForm.employmentType,
          experienceLevel: jobForm.experienceLevel,
          salaryRange: jobForm.salaryRange || null,
          summary: jobForm.summary,
          responsibilities,
          requirements,
          benefits,
          status: jobForm.status,
        }),
      });

      const data = (await res.json()) as { error?: string; job?: JobPostingDTO };
      if (!res.ok || !data.job) {
        notify("error", data.error || "Gagal membuat lowongan.");
      } else {
        setJobs((prev) => [data.job!, ...prev]);
        setShowJobForm(false);
        setJobForm({
          title: "",
          department: "Marine Operations",
          location: "Jakarta & Nationwide Ports",
          employmentType: "FULL_TIME",
          experienceLevel: "2–4 Years",
          salaryRange: "Competitive + Field Allowance",
          summary: "",
          responsibilitiesText: "",
          requirementsText: "",
          benefitsText: "BPJS Kesehatan & Ketenagakerjaan\nField Safety PPE & Offshore Allowance",
          status: "PUBLISHED",
        });
        notify("success", `Lowongan "${data.job.title}" berhasil dibuat.`);
        void refreshAuditLogs();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleJobStatusChange(jobId: string, status: JobStatus) {
    const res = await fetch(`/api/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { error?: string; job?: JobPostingDTO };
    if (!res.ok || !data.job) {
      notify("error", data.error || "Gagal memperbarui status lowongan.");
      return;
    }
    setJobs((prev) => prev.map((j) => (j.id === jobId ? data.job! : j)));
    notify("success", `Status lowongan diubah menjadi ${status}.`);
    void refreshAuditLogs();
  }

  async function handleDeleteJob(jobId: string) {
    if (!window.confirm("Hapus lowongan ini beserta daftar lamaran terkait?")) return;
    const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
    if (!res.ok) {
      notify("error", "Gagal menghapus lowongan.");
      return;
    }
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    notify("success", "Lowongan berhasil dihapus.");
    void refreshAuditLogs();
  }

  async function handleApplicationStatus(appId: string, status: ApplicationStatus) {
    const res = await fetch(`/api/applications/${appId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { error?: string; application?: JobApplicationDTO };
    if (!res.ok || !data.application) {
      notify("error", data.error || "Gagal memperbarui status pelamar.");
      return;
    }
    setApplications((prev) => prev.map((a) => (a.id === appId ? data.application! : a)));
    notify("success", `Status pelamar diperbarui ke ${status}.`);
    void refreshAuditLogs();
  }

  async function handleInquiryStatus(inqId: string, status: InquiryStatus) {
    const res = await fetch(`/api/inquiries/${inqId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { error?: string; inquiry?: SurveyInquiryDTO };
    if (!res.ok || !data.inquiry) {
      notify("error", data.error || "Gagal memperbarui status inquiry.");
      return;
    }
    setInquiries((prev) => prev.map((i) => (i.id === inqId ? data.inquiry! : i)));
    notify("success", `Status survey inquiry diubah menjadi ${status}.`);
    void refreshAuditLogs();
  }

  async function handleCreateCertificate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(certForm),
      });
      const data = (await res.json()) as { error?: string; certificate?: SurveyCertificateDTO };
      if (!res.ok || !data.certificate) {
        notify("error", data.error || "Gagal mendaftarkan nomor sertifikat.");
      } else {
        setCertificates((prev) => [data.certificate!, ...prev]);
        setShowCertForm(false);
        setCertForm({
          certificateNo: "",
          serviceType: "Marine Draft Survey",
          vesselOrBatch: "",
          commodity: "",
          portLocation: "",
          issuedDate: new Date().toISOString().slice(0, 10),
          status: "VALID",
        });
        notify("success", `Sertifikat ${data.certificate.certificateNo} resmi terdaftar untuk verifikasi publik.`);
        void refreshAuditLogs();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleCertificateStatus(certId: string, status: CertificateStatus) {
    const res = await fetch(`/api/certificates/${certId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { error?: string; certificate?: SurveyCertificateDTO };
    if (!res.ok || !data.certificate) {
      notify("error", data.error || "Gagal memperbarui status sertifikat.");
      return;
    }
    setCertificates((prev) => prev.map((c) => (c.id === certId ? data.certificate! : c)));
    notify("success", `Status sertifikat ${data.certificate.certificateNo} diubah menjadi ${status}.`);
    void refreshAuditLogs();
  }

  async function handleDeleteCertificate(certId: string) {
    if (!window.confirm("Hapus nomor sertifikat ini dari registri verifikasi?")) return;
    const res = await fetch(`/api/certificates/${certId}`, { method: "DELETE" });
    if (!res.ok) {
      notify("error", "Gagal menghapus sertifikat.");
      return;
    }
    setCertificates((prev) => prev.filter((c) => c.id !== certId));
    notify("success", "Sertifikat berhasil dihapus dari registri.");
    void refreshAuditLogs();
  }

  // ---------- AI KNOWLEDGE BASE & CHAT MONITORING ACTIONS ----------
  async function refreshAiData() {
    const [logsRes, kbRes] = await Promise.all([
      fetch("/api/assistant/logs"),
      fetch("/api/assistant/knowledge"),
    ]);
    if (logsRes.ok) {
      const d = (await logsRes.json()) as { logs: AiChatLogDTO[] };
      setAiChatLogs(d.logs);
    }
    if (kbRes.ok) {
      const d = (await kbRes.json()) as { entries: AiKnowledgeEntryDTO[] };
      setAiKnowledge(d.entries);
    }
  }

  function promoteChatLogToKnowledge(log: AiChatLogDTO) {
    const stopWords = new Set([
      "yang",
      "dan",
      "apa",
      "apakah",
      "ini",
      "itu",
      "tuh",
      "nih",
      "untuk",
      "dari",
      "bisa",
      "tidak",
      "saya",
      "kami",
      "the",
      "and",
      "for",
      "what",
      "how",
      "with",
      "about",
    ]);
    const extracted = log.question
      .toLowerCase()
      .replace(/[^a-z0-9\s/-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !stopWords.has(w))
      .slice(0, 6);

    setPromotingLogId(log.id);
    setKbForm({
      title: log.question.slice(0, 100),
      category: "FAQ & Company Info",
      keywordsText: extracted.join(", "),
      answerId: "",
      answerEn: "",
      isActive: true,
    });
    setShowKbForm(true);
  }

  async function handleCreateAiKnowledge(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const keywords = kbForm.keywordsText
        .split(",")
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean);

      const res = await fetch("/api/assistant/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: kbForm.title,
          category: kbForm.category,
          keywords,
          answerId: kbForm.answerId,
          answerEn: kbForm.answerEn,
          isActive: kbForm.isActive,
        }),
      });
      const data = (await res.json()) as { error?: string; entry?: AiKnowledgeEntryDTO };
      if (!res.ok || !data.entry) {
        notify("error", data.error || "Gagal menyimpan materi Knowledge Base.");
      } else {
        setAiKnowledge((prev) => [data.entry!, ...prev]);
        if (promotingLogId) {
          await handleResolveChatLog(promotingLogId, true);
          setPromotingLogId(null);
        }
        setShowKbForm(false);
        setKbForm({
          title: "",
          category: "Company Info",
          keywordsText: "",
          answerId: "",
          answerEn: "",
          isActive: true,
        });
        notify("success", `Materi "${data.entry.title}" langsung aktif di NDU AI Assistant!`);
        void refreshAuditLogs();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleKnowledgeActive(entry: AiKnowledgeEntryDTO) {
    const res = await fetch(`/api/assistant/knowledge/${entry.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !entry.isActive }),
    });
    const data = (await res.json()) as { entry?: AiKnowledgeEntryDTO };
    if (res.ok && data.entry) {
      setAiKnowledge((prev) => prev.map((e) => (e.id === entry.id ? data.entry! : e)));
      notify("success", `Materi AI ${data.entry.isActive ? "diaktifkan" : "dinonaktifkan"}.`);
    }
  }

  async function handleDeleteKnowledge(id: string) {
    if (!window.confirm("Hapus dokumen materi ini dari Knowledge Base AI?")) return;
    const res = await fetch(`/api/assistant/knowledge/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAiKnowledge((prev) => prev.filter((e) => e.id !== id));
      notify("success", "Materi dihapus dari Knowledge Base AI.");
      void refreshAuditLogs();
    }
  }

  async function handleResolveChatLog(id: string, resolved: boolean) {
    const res = await fetch(`/api/assistant/logs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resolved }),
    });
    const data = (await res.json()) as { log?: AiChatLogDTO };
    if (res.ok && data.log) {
      setAiChatLogs((prev) => prev.map((l) => (l.id === id ? data.log! : l)));
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: settings.companyName,
          tagline: settings.tagline,
          heroTitle: settings.heroTitle,
          heroSubtitle: settings.heroSubtitle,
          aboutTitle: settings.aboutTitle,
          aboutSummary: settings.aboutSummary,
          officeAddress: settings.officeAddress,
          officePhone: settings.officePhone,
          whatsappPrimary: settings.whatsappPrimary,
          whatsappSecondary: settings.whatsappSecondary,
          emailMarketing: settings.emailMarketing,
          emailOperations: settings.emailOperations,
          announcementEnabled: settings.announcementEnabled,
          announcementText: settings.announcementText,
          careersEnabled: settings.careersEnabled,
          maintenanceMode: settings.maintenanceMode,
        }),
      });
      const data = (await res.json()) as { error?: string; settings?: SiteSettingDTO };
      if (!res.ok || !data.settings) {
        notify("error", data.error || "Gagal menyimpan pengaturan website.");
      } else {
        setSettings(data.settings);
        notify("success", "Pengaturan website berhasil disimpan & langsung aktif di Homepage.");
        void refreshAuditLogs();
      }
    } finally {
      setBusy(false);
    }
  }

  const publishedCount = jobs.filter((j) => j.status === "PUBLISHED").length;
  const newAppsCount = applications.filter((a) => a.status === "NEW").length;
  const newInquiriesCount = inquiries.filter((i) => i.status === "NEW").length;
  const unansweredAiCount = aiChatLogs.filter((l) => l.wasUnanswered && !l.resolved).length;

  const navItems: Array<{ key: TabKey; label: string; icon: React.ElementType; badge?: number }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "jobs", label: "Job Postings", icon: Briefcase, badge: jobs.length },
    { key: "applicants", label: "Applicants", icon: Users, badge: newAppsCount || undefined },
    { key: "inquiries", label: "Survey Inquiries", icon: Inbox, badge: newInquiriesCount || undefined },
    { key: "certificates", label: "Certificates", icon: BadgeCheck, badge: certificates.length },
    {
      key: "ai",
      label: "AI Training & Logs",
      icon: BotMessageSquare,
      badge: unansweredAiCount || undefined,
    },
    { key: "settings", label: "Site Settings", icon: Settings },
    ...(user.role === "SUPER_ADMIN"
      ? [{ key: "audit" as TabKey, label: "Security Audit", icon: ShieldAlert }]
      : []),
  ];

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] outline-none transition focus:border-[#0D62B2] focus:bg-white";

  return (
    <div className="flex min-h-screen bg-[#F4F7FB] text-[#0B1F3A]">
      {/* Authoritative Deep Royal Navy Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col bg-[#0B2C5F] text-white lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <img
            src="/images/brand/logo-mark-dark.webp"
            alt="NEO"
            className="h-7 w-auto shrink-0 object-contain"
          />
          <div className="leading-tight">
            <p className="text-xs font-extrabold uppercase tracking-wider text-white">
              Command
            </p>
            <p className="text-[10px] font-semibold tracking-wider text-[#7DD3FC]">{user.role}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-white text-[#0B2C5F] shadow-sm"
                    : "text-blue-100/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className={`h-4 w-4 ${active ? "text-[#0D62B2]" : "text-[#7DD3FC]"}`} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      active ? "bg-[#EBF3FA] text-[#0D62B2]" : "bg-white/15 text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4 text-xs">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-semibold ${
              storageMode === "postgresql"
                ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                : "border-amber-300/30 bg-amber-400/15 text-amber-100"
            }`}
          >
            <Database className="h-4 w-4 shrink-0" />
            <span>{storageMode === "postgresql" ? "PostgreSQL Active" : "Dev Preview Store"}</span>
          </div>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 font-semibold text-white hover:bg-white/20"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/30 bg-rose-500/15 px-3 py-2 font-semibold text-rose-100 hover:bg-rose-500/25"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Light Workspace */}
      <div className="flex-1 overflow-x-hidden">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur-md sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-extrabold text-[#0B2C5F] sm:text-xl">
                PT. Neo Dinamika Usaha — Management Console
              </h1>
              <p className="text-xs text-slate-500">
                Signed in as <span className="font-semibold text-[#0D62B2]">{user.email}</span> (
                {user.role})
              </p>
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              <Link
                href="/"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2C5F]"
              >
                Public Site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  activeTab === item.key
                    ? "ndu-gradient-primary text-white"
                    : "border border-slate-200 bg-white text-slate-600"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
          {storageMode === "dev-preview" && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <strong>Development Preview Mode:</strong> PostgreSQL belum aktif di{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5">DATABASE_URL</code>, sehingga data
              berjalan di in-memory preview store. Jalankan{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5">docker compose up -d</code> lalu{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5">
                npx prisma db push &amp;&amp; npm run db:seed
              </code>{" "}
              untuk beralih ke PostgreSQL persisten.
            </div>
          )}

          {toast && (
            <div
              className={`rounded-xl border p-3.5 text-sm font-semibold ${
                toast.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {toast.message}
            </div>
          )}

          {/* ================= OVERVIEW TAB ================= */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Published Jobs", value: publishedCount, sub: `${jobs.length} total postings` },
                  { label: "New Applicants", value: newAppsCount, sub: `${applications.length} total candidates` },
                  { label: "New Inquiries", value: newInquiriesCount, sub: `${inquiries.length} total requests` },
                  { label: "Audit Events", value: auditLogs.length, sub: "Security telemetry active" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </p>
                    <p className="ndu-text-gradient mt-2 text-3xl font-extrabold">{stat.value}</p>
                    <p className="mt-1 text-xs text-slate-500">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-base font-extrabold text-[#0B2C5F]">Quick Actions</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("jobs");
                        setShowJobForm(true);
                      }}
                      className="ndu-gradient-primary flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-sm hover:brightness-110"
                    >
                      <Plus className="h-4 w-4" />
                      Post New Vacancy
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("settings")}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm font-bold text-[#0B2C5F] hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA]"
                    >
                      <Settings className="h-4 w-4 text-[#0D62B2]" />
                      Edit Site Settings
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-base font-extrabold text-[#0B2C5F]">
                    Active Security Posture
                  </h2>
                  <ul className="mt-3 space-y-2 text-xs text-slate-600">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0D62B2]" />
                      scrypt Password Hashing + Timing-Safe Comparison &amp; Brute-Force Lockout
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0D62B2]" />
                      HMAC-SHA256 Signed HttpOnly Session Cookies + DB Revocation
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0D62B2]" />
                      Strict CSP, HSTS, X-Frame-Options, CSRF Origin Verification &amp; Rate Limiting
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0D62B2]" />
                      PDF Magic-Byte Validation &amp; Private Non-Public CV Storage
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* ================= JOBS TAB ================= */}
          {activeTab === "jobs" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0B2C5F]">Job Postings Management</h2>
                  <p className="text-xs text-slate-500">
                    Kelola lowongan pekerjaan yang tampil secara real-time di halaman publik /careers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowJobForm((p) => !p)}
                  className="ndu-gradient-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  {showJobForm ? "Close Form" : "Create Job Posting"}
                </button>
              </div>

              {showJobForm && (
                <form
                  onSubmit={handleCreateJob}
                  className="space-y-4 rounded-2xl border border-[#0D62B2]/30 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-base font-extrabold text-[#0B2C5F]">New Job Vacancy</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">Job Title *</label>
                      <input
                        required
                        value={jobForm.title}
                        onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="e.g., Junior Marine Cargo Surveyor"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">Department *</label>
                      <input
                        required
                        value={jobForm.department}
                        onChange={(e) => setJobForm((p) => ({ ...p, department: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">Location *</label>
                      <input
                        required
                        value={jobForm.location}
                        onChange={(e) => setJobForm((p) => ({ ...p, location: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Type</label>
                        <select
                          value={jobForm.employmentType}
                          onChange={(e) =>
                            setJobForm((p) => ({
                              ...p,
                              employmentType: e.target.value as EmploymentType,
                            }))
                          }
                          className={inputClass}
                        >
                          <option value="FULL_TIME">Full Time</option>
                          <option value="CONTRACT">Contract</option>
                          <option value="PROJECT_BASED">Project Based</option>
                          <option value="INTERNSHIP">Internship</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Status</label>
                        <select
                          value={jobForm.status}
                          onChange={(e) =>
                            setJobForm((p) => ({ ...p, status: e.target.value as JobStatus }))
                          }
                          className={inputClass}
                        >
                          <option value="PUBLISHED">PUBLISHED</option>
                          <option value="DRAFT">DRAFT</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Experience Level *
                      </label>
                      <input
                        required
                        value={jobForm.experienceLevel}
                        onChange={(e) =>
                          setJobForm((p) => ({ ...p, experienceLevel: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Salary / Compensation
                      </label>
                      <input
                        value={jobForm.salaryRange}
                        onChange={(e) => setJobForm((p) => ({ ...p, salaryRange: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Role Summary *</label>
                    <textarea
                      required
                      rows={2}
                      value={jobForm.summary}
                      onChange={(e) => setJobForm((p) => ({ ...p, summary: e.target.value }))}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Responsibilities (1 per baris) *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={jobForm.responsibilitiesText}
                        onChange={(e) =>
                          setJobForm((p) => ({ ...p, responsibilitiesText: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Requirements (1 per baris) *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={jobForm.requirementsText}
                        onChange={(e) =>
                          setJobForm((p) => ({ ...p, requirementsText: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="ndu-gradient-primary rounded-full px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {busy ? "Saving..." : "Save Job Posting"}
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            job.status === "PUBLISHED"
                              ? "bg-emerald-50 text-emerald-700"
                              : job.status === "DRAFT"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {job.status}
                        </span>
                        <span className="font-semibold text-[#0D62B2]">{job.department}</span>
                        <span className="text-slate-400">· {job.applicationsCount ?? 0} applicants</span>
                      </div>
                      <h3 className="mt-1.5 text-base font-extrabold text-[#0B2C5F]">{job.title}</h3>
                      <p className="text-xs text-slate-500">
                        {job.location} · {job.employmentType.replace("_", " ")} · {job.experienceLevel}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={job.status}
                        onChange={(e) =>
                          handleJobStatusChange(job.id, e.target.value as JobStatus)
                        }
                        className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#0B2C5F]"
                      >
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="DRAFT">DRAFT</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job.id)}
                        className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                        title="Delete job"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= APPLICANTS TAB ================= */}
          {activeTab === "applicants" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#0B2C5F]">Job Applicants Pipeline</h2>
                <p className="text-xs text-slate-500">
                  Tinjau kandidat masuk, ubah tahap seleksi, dan unduh dokumen CV secara terautentikasi.
                </p>
              </div>

              {applications.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  Belum ada pelamar masuk.
                </div>
              ) : (
                applications.map((app) => (
                  <div
                    key={app.id}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-[#0D62B2]">{app.jobTitle}</p>
                        <h3 className="text-base font-extrabold text-[#0B2C5F]">{app.fullName}</h3>
                        <p className="text-xs text-slate-500">
                          {app.email} · {app.phone} · {app.currentLocation} · {app.yearsExperience} yrs exp
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {app.cvStorageKey && (
                          <a
                            href={`/api/applications/${app.id}/cv`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0D62B2]/30 bg-[#EBF3FA] px-3 py-1.5 text-xs font-bold text-[#0B2C5F] hover:bg-[#0D62B2] hover:text-white"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download CV PDF
                          </a>
                        )}
                        <select
                          value={app.status}
                          onChange={(e) =>
                            handleApplicationStatus(app.id, e.target.value as ApplicationStatus)
                          }
                          className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-bold text-[#0B2C5F]"
                        >
                          <option value="NEW">NEW</option>
                          <option value="REVIEWING">REVIEWING</option>
                          <option value="INTERVIEW">INTERVIEW</option>
                          <option value="OFFERED">OFFERED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>
                      </div>
                    </div>

                    <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-slate-600">
                      {app.coverLetter}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ================= SURVEY INQUIRIES TAB ================= */}
          {activeTab === "inquiries" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#0B2C5F]">Incoming Survey Inquiries</h2>
                <p className="text-xs text-slate-500">
                  Permintaan survei maritim &amp; inspeksi yang dikirim dari Homepage.
                </p>
              </div>

              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-[#EBF3FA] px-3 py-0.5 text-xs font-bold text-[#0D62B2]">
                        {inq.serviceType}
                      </span>
                      <h3 className="mt-2 text-base font-extrabold text-[#0B2C5F]">
                        {inq.companyName} — {inq.contactName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Port: {inq.portLocation}
                        {inq.vesselName ? ` · Vessel: ${inq.vesselName}` : ""}
                        {inq.estimatedDate ? ` · ETA: ${inq.estimatedDate}` : ""}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[#0D62B2]">
                        {inq.email} · {inq.phone}
                      </p>
                    </div>

                    <select
                      value={inq.status}
                      onChange={(e) =>
                        handleInquiryStatus(inq.id, e.target.value as InquiryStatus)
                      }
                      className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-bold text-[#0B2C5F]"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="QUOTED">QUOTED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>

                  <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5 text-xs text-slate-600">
                    {inq.message}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* ================= CERTIFICATES TAB ================= */}
          {activeTab === "certificates" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0B2C5F]">
                    Official Survey Certificates Registry
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kelola nomor sertifikat survei yang dapat diverifikasi secara publik oleh buyer, bank L/C, dan asuransi di Homepage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCertForm((p) => !p)}
                  className="ndu-gradient-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  {showCertForm ? "Close Form" : "Register Certificate"}
                </button>
              </div>

              {showCertForm && (
                <form
                  onSubmit={handleCreateCertificate}
                  className="space-y-4 rounded-2xl border border-[#0D62B2]/30 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-base font-extrabold text-[#0B2C5F]">
                    Register New Official Survey Certificate
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Certificate No. *
                      </label>
                      <input
                        required
                        value={certForm.certificateNo}
                        onChange={(e) =>
                          setCertForm((p) => ({
                            ...p,
                            certificateNo: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder="NDU-2026-DS-0901"
                        className={`${inputClass} font-mono uppercase`}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Survey Type *
                      </label>
                      <input
                        required
                        value={certForm.serviceType}
                        onChange={(e) =>
                          setCertForm((p) => ({ ...p, serviceType: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Vessel / Batch *
                      </label>
                      <input
                        required
                        value={certForm.vesselOrBatch}
                        onChange={(e) =>
                          setCertForm((p) => ({ ...p, vesselOrBatch: e.target.value }))
                        }
                        placeholder="MV Samudera Jaya"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Commodity *
                      </label>
                      <input
                        required
                        value={certForm.commodity}
                        onChange={(e) =>
                          setCertForm((p) => ({ ...p, commodity: e.target.value }))
                        }
                        placeholder="Thermal Coal (50,000 MT)"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Port Location *
                      </label>
                      <input
                        required
                        value={certForm.portLocation}
                        onChange={(e) =>
                          setCertForm((p) => ({ ...p, portLocation: e.target.value }))
                        }
                        placeholder="Tanjung Priok, Jakarta"
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Issued Date *
                        </label>
                        <input
                          required
                          type="date"
                          value={certForm.issuedDate}
                          onChange={(e) =>
                            setCertForm((p) => ({ ...p, issuedDate: e.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Status
                        </label>
                        <select
                          value={certForm.status}
                          onChange={(e) =>
                            setCertForm((p) => ({
                              ...p,
                              status: e.target.value as CertificateStatus,
                            }))
                          }
                          className={inputClass}
                        >
                          <option value="VALID">VALID</option>
                          <option value="REVOKED">REVOKED</option>
                          <option value="EXPIRED">EXPIRED</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="ndu-gradient-primary rounded-full px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {busy ? "Registering..." : "Save Certificate"}
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            cert.status === "VALID"
                              ? "bg-emerald-50 text-emerald-700"
                              : cert.status === "REVOKED"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {cert.status}
                        </span>
                        <span className="font-mono font-bold text-[#0D62B2]">
                          {cert.certificateNo}
                        </span>
                        <span className="text-slate-400">· Issued {cert.issuedDate}</span>
                      </div>
                      <h3 className="mt-1.5 text-base font-extrabold text-[#0B2C5F]">
                        {cert.serviceType} — {cert.vesselOrBatch}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {cert.commodity} · {cert.portLocation}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={cert.status}
                        onChange={(e) =>
                          handleCertificateStatus(cert.id, e.target.value as CertificateStatus)
                        }
                        className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-bold text-[#0B2C5F]"
                      >
                        <option value="VALID">VALID</option>
                        <option value="REVOKED">REVOKED</option>
                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteCertificate(cert.id)}
                        className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                        title="Delete certificate"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= AI TRAINING & CHAT LOGS TAB ================= */}
          {activeTab === "ai" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0B2C5F]">
                    NDU AI Self-Maintenance &amp; Knowledge Base
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pantau pertanyaan pengunjung yang belum dikuasai AI, lalu tambahkan dokumen penjelasan baru ke Knowledge Base secara instan.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={refreshAiData}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0B2C5F] hover:bg-[#EBF3FA]"
                  >
                    <Activity className="h-3.5 w-3.5 text-[#0D62B2]" />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPromotingLogId(null);
                      setShowKbForm((p) => !p);
                    }}
                    className="ndu-gradient-primary inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold text-white shadow-sm"
                  >
                    <Plus className="h-4 w-4" />
                    {showKbForm ? "Close Form" : "Tambah Materi AI"}
                  </button>
                </div>
              </div>

              {/* AI Health Summary */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Total Chat Queries
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0B2C5F]">{aiChatLogs.length}</p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    Unanswered (Perlu Materi Baru)
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-amber-800">{unansweredAiCount}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Active Knowledge Docs
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0D62B2]">
                    {aiKnowledge.filter((k) => k.isActive).length}
                  </p>
                </div>
              </div>

              {/* Add Knowledge Base Document Form */}
              {showKbForm && (
                <form
                  onSubmit={handleCreateAiKnowledge}
                  className="space-y-4 rounded-2xl border border-[#0D62B2]/35 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B2C5F]">
                      <Sparkles className="h-4 w-4 text-[#0D62B2]" />
                      {promotingLogId
                        ? "Ajarkan Topik Baru dari Riwayat Chat ke AI"
                        : "Tambah Dokumen Knowledge Base Baru"}
                    </h3>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Judul Topik / Materi *
                      </label>
                      <input
                        required
                        value={kbForm.title}
                        onChange={(e) => setKbForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="Contoh: Prosedur Fumigasi & Sertifikat ISO"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Kategori *
                      </label>
                      <input
                        required
                        value={kbForm.category}
                        onChange={(e) => setKbForm((p) => ({ ...p, category: e.target.value }))}
                        placeholder="Export-Import / Services / Compliance"
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Kata Kunci Pemicu Multi-Bahasa (pisahkan dengan koma) *
                      </label>
                      <input
                        required
                        value={kbForm.keywordsText}
                        onChange={(e) =>
                          setKbForm((p) => ({ ...p, keywordsText: e.target.value }))
                        }
                        placeholder="contoh: dokumen, syarat, bill of lading, b/l, packing list, documents, requirements"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Jawaban Resmi (Bahasa Indonesia) *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={kbForm.answerId}
                        onChange={(e) => setKbForm((p) => ({ ...p, answerId: e.target.value }))}
                        placeholder="Tulis penjelasan resmi PT. Neo Dinamika Usaha dalam Bahasa Indonesia..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Official Answer (English) *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={kbForm.answerEn}
                        onChange={(e) => setKbForm((p) => ({ ...p, answerEn: e.target.value }))}
                        placeholder="Write the official PT. Neo Dinamika Usaha answer in English..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="ndu-gradient-primary rounded-full px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {busy ? "Menyimpan..." : "Simpan & Aktifkan di NDU AI"}
                  </button>
                </form>
              )}

              {/* Section 1: Pantau Riwayat Chat & Unanswered Gaps */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0B2C5F]">
                      Pantau Riwayat Chat Pengunjung
                    </h3>
                    <p className="text-xs text-slate-500">
                      Periksa pertanyaan yang gagal dijawab AI lalu klik &ldquo;Ajarkan ke AI&rdquo; untuk melengkapi Knowledge Base.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAiLogFilter("unanswered")}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                        aiLogFilter === "unanswered"
                          ? "bg-amber-600 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Gagal Dijawab ({unansweredAiCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiLogFilter("all")}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                        aiLogFilter === "all"
                          ? "bg-[#0B2C5F] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Semua Riwayat ({aiChatLogs.length})
                    </button>
                  </div>
                </div>

                {(() => {
                  const visibleLogs =
                    aiLogFilter === "unanswered"
                      ? aiChatLogs.filter((l) => l.wasUnanswered && !l.resolved)
                      : aiChatLogs;

                  if (visibleLogs.length === 0) {
                    return (
                      <p className="rounded-xl bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
                        {aiLogFilter === "unanswered"
                          ? "Tidak ada pertanyaan gagal dijawab yang menunggu tindak lanjut."
                          : "Belum ada riwayat chat pengunjung yang tercatat."}
                      </p>
                    );
                  }

                  return (
                    <div className="space-y-2.5">
                      {visibleLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-bold ${
                                  log.wasUnanswered
                                    ? log.resolved
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-amber-100 text-amber-800"
                                    : "bg-[#EBF3FA] text-[#0D62B2]"
                                }`}
                              >
                                {log.wasUnanswered
                                  ? log.resolved
                                    ? "RESOLVED"
                                    : "UNANSWERED"
                                  : log.matchedTopic || "ANSWERED"}
                              </span>
                              <span className="font-mono text-slate-400">
                                {new Date(log.createdAt).toLocaleString("id-ID")}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-[#0B2C5F]">
                              &ldquo;{log.question}&rdquo;
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {log.wasUnanswered && !log.resolved && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => promoteChatLogToKnowledge(log)}
                                  className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white"
                                >
                                  <BookOpen className="h-3.5 w-3.5" />
                                  Ajarkan ke AI
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleResolveChatLog(log.id, true)}
                                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                                >
                                  Abaikan
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Section 2: Dynamic Knowledge Base Documents */}
              <div className="space-y-3">
                <h3 className="text-base font-extrabold text-[#0B2C5F]">
                  Dokumen Knowledge Base Aktif ({aiKnowledge.length})
                </h3>
                {aiKnowledge.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-bold ${
                              entry.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {entry.isActive ? "ACTIVE" : "PAUSED"}
                          </span>
                          <span className="font-semibold text-[#0D62B2]">{entry.category}</span>
                          <span className="text-slate-400">· {entry.hitCount}x terjawab</span>
                        </div>
                        <h4 className="mt-1.5 text-base font-extrabold text-[#0B2C5F]">
                          {entry.title}
                        </h4>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {entry.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="rounded-full bg-[#F4F7FB] px-2.5 py-0.5 font-mono text-[11px] text-slate-600"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleKnowledgeActive(entry)}
                          className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#0B2C5F] hover:bg-[#EBF3FA]"
                        >
                          {entry.isActive ? "Pause" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteKnowledge(entry.id)}
                          className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                          title="Delete knowledge entry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= SITE SETTINGS TAB ================= */}
          {activeTab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <h2 className="text-xl font-extrabold text-[#0B2C5F]">Website &amp; Brand Settings</h2>
                <p className="text-xs text-slate-500">
                  Perubahan di sini langsung memperbarui konten Homepage &amp; Portal Karir.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Company Name</label>
                  <input
                    value={settings.companyName}
                    onChange={(e) => setSettings((p) => ({ ...p, companyName: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Corporate Motto / Tagline
                  </label>
                  <input
                    value={settings.tagline}
                    onChange={(e) => setSettings((p) => ({ ...p, tagline: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Homepage Hero Headline
                  </label>
                  <input
                    value={settings.heroTitle}
                    onChange={(e) => setSettings((p) => ({ ...p, heroTitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Homepage Hero Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={settings.heroSubtitle}
                    onChange={(e) => setSettings((p) => ({ ...p, heroSubtitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Office Phone</label>
                  <input
                    value={settings.officePhone}
                    onChange={(e) => setSettings((p) => ({ ...p, officePhone: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    WhatsApp 24/7 Primary
                  </label>
                  <input
                    value={settings.whatsappPrimary}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, whatsappPrimary: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Marketing Email
                  </label>
                  <input
                    type="email"
                    value={settings.emailMarketing}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, emailMarketing: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Operations Email
                  </label>
                  <input
                    type="email"
                    value={settings.emailOperations}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, emailOperations: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Head Office Address
                  </label>
                  <input
                    value={settings.officeAddress}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, officeAddress: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Top Announcement Bar Text
                  </label>
                  <input
                    value={settings.announcementText}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, announcementText: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
                <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs font-bold text-[#0B2C5F]">
                  <input
                    type="checkbox"
                    checked={settings.announcementEnabled}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, announcementEnabled: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#0D62B2]"
                  />
                  Show Announcement Bar
                </label>

                <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs font-bold text-[#0B2C5F]">
                  <input
                    type="checkbox"
                    checked={settings.careersEnabled}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, careersEnabled: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#0D62B2]"
                  />
                  Enable Careers Portal
                </label>

                <label className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-bold text-amber-900">
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, maintenanceMode: e.target.checked }))
                    }
                    className="h-4 w-4 accent-amber-600"
                  />
                  Maintenance Mode
                </label>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="ndu-gradient-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#0B2C5F]/20 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {busy ? "Saving Settings..." : "Save Website Settings"}
              </button>
            </form>
          )}

          {/* ================= SECURITY AUDIT LOGS TAB ================= */}
          {activeTab === "audit" && user.role === "SUPER_ADMIN" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0B2C5F]">Security Audit Trail</h2>
                  <p className="text-xs text-slate-500">
                    Catatan aktivitas autentikasi, perubahan lowongan, pengunduhan CV, dan pengaturan situs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={refreshAuditLogs}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0B2C5F] hover:bg-[#EBF3FA]"
                >
                  <Activity className="h-3.5 w-3.5 text-[#0D62B2]" />
                  Refresh
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-bold">Timestamp</th>
                      <th className="px-4 py-3 font-bold">Action</th>
                      <th className="px-4 py-3 font-bold">Actor</th>
                      <th className="px-4 py-3 font-bold">Resource</th>
                      <th className="px-4 py-3 font-bold">IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                          {new Date(log.createdAt).toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-[#0D62B2]">
                          {log.action}
                        </td>
                        <td className="px-4 py-3">{log.actorEmail ?? "System"}</td>
                        <td className="px-4 py-3 font-mono text-slate-500">
                          {log.resourceType}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-500">
                          {log.ipAddress ?? "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
