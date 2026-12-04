"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  BarChart3,
  BotMessageSquare,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Database,
  ExternalLink,
  FileDown,
  Globe,
  Inbox,
  LogOut,
  Menu,
  Moon,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldAlert,
  Sun,
  User,
  UserCog,
  Users,
  X,
} from "lucide-react";
import type {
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
import type {
  AdminDashboardClientProps,
  AdminTabKey,
  AnalyticsRange,
  ConfirmDialogState,
} from "@/components/admin/admin-types";
import { exportRowsToCsv } from "@/components/admin/admin-types";
import {
  AdminCommandPalette,
  AdminConfirmModal,
  type CommandPaletteItem,
} from "@/components/admin/AdminPrimitives";
import { AdminAnalyticsOverview } from "@/components/admin/AdminAnalyticsOverview";
import { AdminApprovalCenter } from "@/components/admin/AdminApprovalCenter";
import {
  ApplicantsTab,
  InquiriesTab,
  JobsTab,
} from "@/components/admin/AdminOperationsTabs";
import {
  AiTrainingTab,
  CertificatesTab,
} from "@/components/admin/AdminRegistryAiTabs";
import { AuditTab, SettingsTab } from "@/components/admin/AdminGovernanceTabs";
import { AdminArticlesTab } from "@/components/admin/AdminArticlesTab";
import { AdminAccountsTab } from "@/components/admin/AdminAccountsTab";
import { useBlogArticles } from "@/lib/blog-articles-store";
import { useAdminAccounts } from "@/lib/admin-accounts-store";

const VALID_TABS: AdminTabKey[] = [
  "overview",
  "approvals",
  "inquiries",
  "applicants",
  "jobs",
  "articles",
  "certificates",
  "ai",
  "accounts",
  "settings",
  "audit",
];

const TAB_META: Record<AdminTabKey, { title: string; subtitle: string }> = {
  overview: {
    title: "Executive Operations Overview",
    subtitle: "PT. Neo Dinamika Usaha · Nationwide Port Assurance",
  },
  approvals: {
    title: "Approval Center",
    subtitle: "Unified triage queue for inquiries, candidates, drafts, and AI gaps",
  },
  inquiries: {
    title: "Survey Inquiries",
    subtitle: "Client inspection requests & 24/7 WhatsApp dispatch",
  },
  applicants: {
    title: "Job Applicants",
    subtitle: "Candidate pipeline, private HR notes, and CV PDF downloads",
  },
  jobs: {
    title: "Job Postings",
    subtitle: "Manage active recruitment vacancies published to /careers",
  },
  articles: {
    title: "Articles CMS",
    subtitle: "Publish, feature (#1), and manage corporate articles synced to Homepage & /articles",
  },
  certificates: {
    title: "Certificates Registry",
    subtitle: "Official trade survey certificates & live public verification",
  },
  ai: {
    title: "Neo Assistance AI Training & Logs",
    subtitle: "Knowledge base documents & visitor conversation telemetry",
  },
  accounts: {
    title: "Account Settings & Team Access",
    subtitle: "Personal corporate profile, No. ID PT, HRD multi-account roles & Super Admin governance",
  },
  settings: {
    title: "Site Settings",
    subtitle: "Brand identity, 24/7 contacts, and portal controls",
  },
  audit: {
    title: "Security Audit Trail",
    subtitle: "Authenticated administrative actions & access posture",
  },
};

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

  const [activeTab, setActiveTabState] = useState<AdminTabKey>("overview");
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Command Center": true,
    Operations: true,
    "Trust & AI": true,
    Governance: true,
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const [inquirySearchSeed, setInquirySearchSeed] = useState("");
  const [showJobDrawer, setShowJobDrawer] = useState(false);
  const [showKbDrawer, setShowKbDrawer] = useState(false);

  const [jobs, setJobs] = useState<JobPostingDTO[]>(initialJobs);
  const [applications, setApplications] = useState<JobApplicationDTO[]>(initialApplications);
  const [inquiries, setInquiries] = useState<SurveyInquiryDTO[]>(initialInquiries);
  const [certificates, setCertificates] = useState<SurveyCertificateDTO[]>(initialCertificates);
  const [aiKnowledge, setAiKnowledge] = useState<AiKnowledgeEntryDTO[]>(initialAiKnowledge);
  const [aiChatLogs, setAiChatLogs] = useState<AiChatLogDTO[]>(initialAiChatLogs);
  const [settings, setSettings] = useState<SiteSettingDTO>(initialSettings);
  const [savedSettings, setSavedSettings] = useState<SiteSettingDTO>(initialSettings);
  const [auditLogs, setAuditLogs] = useState<AuditLogDTO[]>(initialAuditLogs);
  const managedArticles = useBlogArticles();
  const teamAccounts = useAdminAccounts(user);
  const activeAccount = useMemo(
    () =>
      teamAccounts.find(
        (a) =>
          a.id === user.id || a.email.toLowerCase() === user.email.toLowerCase()
      ) ?? null,
    [teamAccounts, user.id, user.email]
  );

  const [promotingLogId, setPromotingLogId] = useState<string | null>(null);
  const [kbForm, setKbForm] = useState({
    title: "",
    category: "Company Info",
    keywordsText: "",
    answerId: "",
    answerEn: "",
    isActive: true,
  });

  const [busy, setBusy] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sync active tab with URL query (?tab=...) so refreshes keep user context
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramTab = params.get("tab") as AdminTabKey | null;
    if (paramTab && VALID_TABS.includes(paramTab)) {
      if (paramTab === "audit" && user.role !== "SUPER_ADMIN") return;
      setActiveTabState(paramTab);
    }
  }, [user.role]);

  const setActiveTab = useCallback((next: AdminTabKey) => {
    setActiveTabState(next);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", next);
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  // Hydrate persisted Admin Light/Dark preference
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ndu_admin_theme");
      if (saved === "dark") setDarkMode(true);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("ndu_admin_theme", next ? "dark" : "light");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  // Close Account Dropdown on outside click or Escape
  useEffect(() => {
    if (!accountMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [accountMenuOpen]);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const refreshAuditLogs = useCallback(async () => {
    if (user.role !== "SUPER_ADMIN") return;
    const res = await fetch("/api/audit-logs");
    if (res.ok) {
      const data = (await res.json()) as { logs: AuditLogDTO[] };
      setAuditLogs(data.logs);
    }
  }, [user.role]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  /* ================= API MUTATION HANDLERS ================= */
  async function handleCreateJob(payload: {
    title: string;
    department: string;
    location: string;
    employmentType: EmploymentType;
    experienceLevel: string;
    salaryRange: string;
    summary: string;
    responsibilitiesText: string;
    requirementsText: string;
    benefitsText: string;
    status: JobStatus;
  }): Promise<boolean> {
    setBusy(true);
    try {
      const responsibilities = payload.responsibilitiesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const requirements = payload.requirementsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const benefits = payload.benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: payload.title,
          department: payload.department,
          location: payload.location,
          employmentType: payload.employmentType,
          experienceLevel: payload.experienceLevel,
          salaryRange: payload.salaryRange || null,
          summary: payload.summary,
          responsibilities,
          requirements,
          benefits,
          status: payload.status,
        }),
      });
      const data = (await res.json()) as { error?: string; job?: JobPostingDTO };
      if (!res.ok || !data.job) {
        notify("error", data.error || "Unable to create job vacancy.");
        return false;
      }
      setJobs((prev) => [data.job!, ...prev]);
      notify("success", `Vacancy “${data.job.title}” created.`);
      void refreshAuditLogs();
      return true;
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
      notify("error", data.error || "Unable to update job status.");
      return;
    }
    setJobs((prev) => prev.map((j) => (j.id === jobId ? data.job! : j)));
    notify("success", `Vacancy status updated to ${status}.`);
    void refreshAuditLogs();
  }

  async function handleDeleteJob(jobId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
      if (!res.ok) {
        notify("error", "Unable to delete job posting.");
        return;
      }
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      notify("success", "Job posting deleted.");
      void refreshAuditLogs();
    } finally {
      setBusy(false);
    }
  }

  async function handleApplicantUpdate(
    appId: string,
    status: ApplicationStatus,
    internalNotes?: string
  ) {
    const res = await fetch(`/api/applications/${appId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        ...(internalNotes !== undefined ? { internalNotes } : {}),
      }),
    });
    const data = (await res.json()) as { error?: string; application?: JobApplicationDTO };
    if (!res.ok || !data.application) {
      notify("error", data.error || "Unable to update candidate record.");
      return;
    }
    setApplications((prev) => prev.map((a) => (a.id === appId ? data.application! : a)));
    notify("success", `Candidate updated (${status}).`);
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
      notify("error", data.error || "Unable to update inquiry status.");
      return;
    }
    setInquiries((prev) => prev.map((i) => (i.id === inqId ? data.inquiry! : i)));
    notify("success", `Survey inquiry marked ${status}.`);
    void refreshAuditLogs();
  }

  async function handleCreateCertificate(payload: {
    certificateNo: string;
    serviceType: string;
    vesselOrBatch: string;
    commodity: string;
    portLocation: string;
    issuedDate: string;
    status: CertificateStatus;
  }): Promise<boolean> {
    setBusy(true);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string; certificate?: SurveyCertificateDTO };
      if (!res.ok || !data.certificate) {
        notify("error", data.error || "Unable to register certificate.");
        return false;
      }
      setCertificates((prev) => [data.certificate!, ...prev]);
      notify("success", `Certificate ${data.certificate.certificateNo} registered.`);
      void refreshAuditLogs();
      return true;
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
      notify("error", data.error || "Unable to update certificate status.");
      return;
    }
    setCertificates((prev) => prev.map((c) => (c.id === certId ? data.certificate! : c)));
    notify("success", `Certificate ${data.certificate.certificateNo} set to ${status}.`);
    void refreshAuditLogs();
  }

  async function handleDeleteCertificate(certId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/certificates/${certId}`, { method: "DELETE" });
      if (!res.ok) {
        notify("error", "Unable to delete certificate.");
        return;
      }
      setCertificates((prev) => prev.filter((c) => c.id !== certId));
      notify("success", "Certificate removed from registry.");
      void refreshAuditLogs();
    } finally {
      setBusy(false);
    }
  }

  async function refreshAiData() {
    const [kbRes, logRes] = await Promise.all([
      fetch("/api/assistant/knowledge"),
      fetch("/api/assistant/logs"),
    ]);
    if (kbRes.ok) {
      const d = (await kbRes.json()) as { entries: AiKnowledgeEntryDTO[] };
      setAiKnowledge(d.entries);
    }
    if (logRes.ok) {
      const d = (await logRes.json()) as { logs: AiChatLogDTO[] };
      setAiChatLogs(d.logs);
    }
    notify("success", "AI telemetry refreshed.");
  }

  function promoteChatLogToKnowledge(log: AiChatLogDTO) {
    const cleanKeywords = log.question
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3)
      .slice(0, 6)
      .join(", ");

    setPromotingLogId(log.id);
    setKbForm({
      title: log.question.slice(0, 80),
      category: "Visitor Inquiry",
      keywordsText: cleanKeywords || log.question.toLowerCase(),
      answerId: "",
      answerEn: "",
      isActive: true,
    });
    setActiveTab("ai");
    setShowKbDrawer(true);
  }

  async function handleCreateAiKnowledge(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const keywords = kbForm.keywordsText
        .split(",")
        .map((k) => k.trim())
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
        notify("error", data.error || "Unable to save AI knowledge entry.");
        return;
      }

      setAiKnowledge((prev) => [data.entry!, ...prev]);
      if (promotingLogId) {
        await fetch(`/api/assistant/logs/${promotingLogId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resolved: true }),
        });
        setAiChatLogs((prev) =>
          prev.map((l) => (l.id === promotingLogId ? { ...l, resolved: true } : l))
        );
        setPromotingLogId(null);
      }

      setShowKbDrawer(false);
      setKbForm({
        title: "",
        category: "Company Info",
        keywordsText: "",
        answerId: "",
        answerEn: "",
        isActive: true,
      });
      notify("success", `Knowledge “${data.entry.title}” is now live in Neo Assistance AI.`);
      void refreshAuditLogs();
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
      setAiKnowledge((prev) => prev.map((k) => (k.id === entry.id ? data.entry! : k)));
      notify(
        "success",
        `AI knowledge “${entry.title}” ${data.entry.isActive ? "activated" : "paused"}.`
      );
    }
  }

  async function handleDeleteKnowledge(id: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/assistant/knowledge/${id}`, { method: "DELETE" });
      if (res.ok) {
        setAiKnowledge((prev) => prev.filter((e) => e.id !== id));
        notify("success", "Knowledge entry removed.");
        void refreshAuditLogs();
      }
    } finally {
      setBusy(false);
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
      notify("success", "Chat log marked resolved.");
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
        notify("error", data.error || "Unable to save website settings.");
      } else {
        setSettings(data.settings);
        setSavedSettings(data.settings);
        notify("success", "Website settings saved and active on Homepage.");
        void refreshAuditLogs();
      }
    } finally {
      setBusy(false);
    }
  }

  /* ================= DERIVED COUNTERS & NAV GROUPS ================= */
  const newAppsCount = applications.filter(
    (a) => a.status === "NEW" || a.status === "REVIEWING"
  ).length;
  const newInquiriesCount = inquiries.filter((i) => i.status === "NEW").length;
  const draftJobsCount = jobs.filter((j) => j.status === "DRAFT").length;
  const unansweredAiCount = aiChatLogs.filter((l) => l.wasUnanswered && !l.resolved).length;
  const totalApprovalsCount =
    newInquiriesCount + newAppsCount + draftJobsCount + unansweredAiCount;

  const navGroups: Array<{
    group: string;
    accent: {
      dot: string;
      headerText: string;
      iconWrapRest: string;
      iconWrapActive: string;
      iconRest: string;
      iconActive: string;
      activePill: string;
      hoverItem: string;
      badgeRest: string;
      badgeActive: string;
      divider: string;
    };
    items: Array<{
      key: AdminTabKey;
      label: string;
      icon: React.ElementType;
      badge?: number;
    }>;
  }> = [
    {
      group: "Command Center",
      accent: {
        dot: "bg-[#0D62B2]",
        headerText: darkMode ? "text-sky-300" : "text-[#0D62B2]",
        iconWrapRest: darkMode ? "bg-sky-500/15" : "bg-[#EBF4FD]",
        iconWrapActive: "bg-white/20",
        iconRest: darkMode ? "text-sky-300" : "text-[#0D62B2]",
        iconActive: "text-white",
        activePill:
          "bg-gradient-to-r from-[#0B2C5F] via-[#0D62B2] to-[#1A88D8] text-white shadow-[0_12px_24px_-10px_rgba(13,98,178,0.58),inset_0_1px_0_rgba(255,255,255,0.28)]",
        hoverItem: darkMode
          ? "text-slate-200 hover:bg-sky-400/10 hover:text-white"
          : "text-slate-700 hover:bg-white hover:text-[#0B2C5F] hover:shadow-[0_6px_16px_-10px_rgba(11,44,95,0.22)]",
        badgeRest: darkMode
          ? "bg-sky-400/20 text-sky-200"
          : "bg-[#E6F1FC] text-[#0D62B2]",
        badgeActive: "bg-white/22 text-white",
        divider: darkMode ? "bg-sky-400/45" : "bg-[#0D62B2]/30",
      },
      items: [
        { key: "overview", label: "Analytics Overview", icon: BarChart3 },
        {
          key: "approvals",
          label: "Approval Center",
          icon: ClipboardCheck,
          badge: totalApprovalsCount || undefined,
        },
      ],
    },
    {
      group: "Operations",
      accent: {
        dot: "bg-emerald-500",
        headerText: darkMode ? "text-emerald-300" : "text-emerald-700",
        iconWrapRest: darkMode ? "bg-emerald-500/15" : "bg-emerald-50",
        iconWrapActive: "bg-white/20",
        iconRest: darkMode ? "text-emerald-300" : "text-emerald-600",
        iconActive: "text-white",
        activePill:
          "bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500 text-white shadow-[0_12px_24px_-10px_rgba(5,150,105,0.55),inset_0_1px_0_rgba(255,255,255,0.26)]",
        hoverItem: darkMode
          ? "text-slate-200 hover:bg-emerald-400/10 hover:text-white"
          : "text-slate-700 hover:bg-white hover:text-emerald-950 hover:shadow-[0_6px_16px_-10px_rgba(5,150,105,0.24)]",
        badgeRest: darkMode
          ? "bg-emerald-400/20 text-emerald-200"
          : "bg-emerald-100/80 text-emerald-800",
        badgeActive: "bg-white/22 text-white",
        divider: darkMode ? "bg-emerald-400/45" : "bg-emerald-500/35",
      },
      items: [
        {
          key: "inquiries",
          label: "Survey Inquiries",
          icon: Inbox,
          badge: newInquiriesCount || undefined,
        },
        {
          key: "applicants",
          label: "Job Applicants",
          icon: Users,
          badge: newAppsCount || undefined,
        },
        { key: "jobs", label: "Job Postings", icon: Briefcase, badge: jobs.length },
      ],
    },
    {
      group: "Trust & AI",
      accent: {
        dot: "bg-amber-500",
        headerText: darkMode ? "text-amber-300" : "text-amber-700",
        iconWrapRest: darkMode ? "bg-amber-500/15" : "bg-amber-50",
        iconWrapActive: "bg-white/20",
        iconRest: darkMode ? "text-amber-300" : "text-amber-600",
        iconActive: "text-white",
        activePill:
          "bg-gradient-to-r from-amber-600 via-amber-500 to-orange-500 text-white shadow-[0_12px_24px_-10px_rgba(217,119,6,0.52),inset_0_1px_0_rgba(255,255,255,0.28)]",
        hoverItem: darkMode
          ? "text-slate-200 hover:bg-amber-400/10 hover:text-white"
          : "text-slate-700 hover:bg-white hover:text-amber-950 hover:shadow-[0_6px_16px_-10px_rgba(217,119,6,0.22)]",
        badgeRest: darkMode
          ? "bg-amber-400/20 text-amber-200"
          : "bg-amber-100/90 text-amber-800",
        badgeActive: "bg-white/22 text-white",
        divider: darkMode ? "bg-amber-400/45" : "bg-amber-500/35",
      },
      items: [
        {
          key: "certificates",
          label: "Certificates",
          icon: BadgeCheck,
          badge: certificates.length,
        },
        {
          key: "ai",
          label: "AI Training & Logs",
          icon: BotMessageSquare,
          badge: unansweredAiCount || undefined,
        },
      ],
    },
    {
      group: "Governance",
      accent: {
        dot: "bg-rose-500",
        headerText: darkMode ? "text-rose-300" : "text-rose-700",
        iconWrapRest: darkMode ? "bg-rose-500/15" : "bg-rose-50",
        iconWrapActive: "bg-white/20",
        iconRest: darkMode ? "text-rose-300" : "text-rose-600",
        iconActive: "text-white",
        activePill:
          "bg-gradient-to-r from-rose-700 via-rose-600 to-pink-600 text-white shadow-[0_12px_24px_-10px_rgba(225,29,72,0.5),inset_0_1px_0_rgba(255,255,255,0.25)]",
        hoverItem: darkMode
          ? "text-slate-200 hover:bg-rose-400/10 hover:text-white"
          : "text-slate-700 hover:bg-white hover:text-rose-950 hover:shadow-[0_6px_16px_-10px_rgba(225,29,72,0.2)]",
        badgeRest: darkMode
          ? "bg-rose-400/20 text-rose-200"
          : "bg-rose-100/85 text-rose-800",
        badgeActive: "bg-white/22 text-white",
        divider: darkMode ? "bg-rose-400/45" : "bg-rose-500/35",
      },
      items: [
        {
          key: "articles",
          label: "Articles",
          icon: Newspaper,
          badge: managedArticles.filter((a) => a.status === "PUBLISHED").length,
        },
        {
          key: "accounts",
          label: "Accounts & Roles",
          icon: UserCog,
          badge: teamAccounts.filter((a) => a.status === "ACTIVE").length,
        },
        { key: "settings", label: "Site Settings", icon: Settings },
        ...(user.role === "SUPER_ADMIN"
          ? [{ key: "audit" as AdminTabKey, label: "Security Audit", icon: ShieldAlert }]
          : []),
      ],
    },
  ];

  const userInitials = useMemo(() => {
    const parts = (user.name || user.email || "AD").trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");
  }, [user.name, user.email]);

  function toggleGroup(groupName: string) {
    setOpenGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  }

  // Global Command Palette Search Index
  const commandItems = useMemo<CommandPaletteItem[]>(() => {
    const navCmds: CommandPaletteItem[] = navGroups.flatMap((g) =>
      g.items.map((item) => ({
        id: `nav-${item.key}`,
        group: `Go to · ${g.group}`,
        title: item.label,
        subtitle: TAB_META[item.key].subtitle,
        tab: item.key,
        onSelect: () => setActiveTab(item.key),
      }))
    );

    const certCmds: CommandPaletteItem[] = certificates.slice(0, 8).map((c) => ({
      id: `cmd-cert-${c.id}`,
      group: "Certificate",
      title: `${c.certificateNo} — ${c.vesselOrBatch}`,
      subtitle: `${c.serviceType} · ${c.portLocation} · ${c.status}`,
      tab: "certificates",
      onSelect: () => setActiveTab("certificates"),
    }));

    const inqCmds: CommandPaletteItem[] = inquiries.slice(0, 8).map((i) => ({
      id: `cmd-inq-${i.id}`,
      group: "Survey Inquiry",
      title: `${i.companyName} — ${i.serviceType}`,
      subtitle: `${i.portLocation} · ${i.status}`,
      tab: "inquiries",
      onSelect: () => {
        setInquirySearchSeed(i.companyName);
        setActiveTab("inquiries");
      },
    }));

    const appCmds: CommandPaletteItem[] = applications.slice(0, 8).map((a) => ({
      id: `cmd-app-${a.id}`,
      group: "Applicant",
      title: `${a.fullName} — ${a.jobTitle ?? "Candidate"}`,
      subtitle: `${a.currentLocation} · ${a.status}`,
      tab: "applicants",
      onSelect: () => setActiveTab("applicants"),
    }));

    return [...navCmds, ...inqCmds, ...certCmds, ...appCmds];
  }, [certificates, inquiries, applications, setActiveTab, navGroups]);

  function handleQuickExportOverview() {
    exportRowsToCsv(
      `ndu-operations-summary-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Type", "Status", "Title / Company", "Location / Port", "Created"],
      [
        ...inquiries.map((i) => [
          "Survey Inquiry",
          i.status,
          `${i.companyName} (${i.serviceType})`,
          i.portLocation,
          i.createdAt,
        ]),
        ...applications.map((a) => [
          "Job Applicant",
          a.status,
          `${a.fullName} (${a.jobTitle ?? ""})`,
          a.currentLocation,
          a.createdAt,
        ]),
        ...certificates.map((c) => [
          "Certificate",
          c.status,
          `${c.certificateNo} (${c.vesselOrBatch})`,
          c.portLocation,
          c.issuedDate,
        ]),
      ]
    );
    notify("success", "Operations summary exported as CSV.");
  }

  const sidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = sidebarCollapsed && !isMobileDrawer;

    return (
      <div
        className={`admin-sidebar-card flex h-full flex-col overflow-hidden ${
          isMobileDrawer ? "rounded-r-[26px]" : "rounded-[26px]"
        }`}
      >
        {/* Sculpted Brand Header (Stacked Dead-Center When Collapsed, Split Row When Expanded) */}
        <div
          className={`border-b ${
            darkMode ? "border-white/10" : "border-slate-200/80"
          } ${
            isCompact
              ? "flex flex-col items-center gap-3 px-2 py-4"
              : "flex items-center justify-between gap-2 px-4 py-4"
          }`}
        >
          <div className={`flex min-w-0 items-center ${isCompact ? "justify-center" : "gap-3"}`}>
            <div
              className={`flex shrink-0 items-center justify-center rounded-2xl border shadow-xs transition-colors ${
                darkMode
                  ? "border-sky-400/20 bg-white/[0.06]"
                  : "border-slate-200/80 bg-gradient-to-br from-[#F4F9FF] to-[#E8F2FC]"
              } ${isCompact ? "h-10 w-10 p-1.5" : "h-10 w-11 p-1.5"}`}
            >
              <img
                src={darkMode ? "/images/brand/logo-mark-dark.webp" : "/images/brand/logo-mark.webp"}
                alt="PT. Neo Dinamika Usaha"
                width={42}
                height={28}
                className="h-5 w-auto object-contain"
              />
            </div>

            {!isCompact && (
              <div className="min-w-0 leading-tight">
                <p
                  className={`truncate text-[13px] font-extrabold tracking-tight ${
                    darkMode ? "text-white" : "text-[#0B2C5F]"
                  }`}
                >
                  Command Portal
                </p>
                <span
                  className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold tracking-wider ${
                    darkMode
                      ? "bg-sky-400/15 text-sky-300"
                      : "bg-[#EBF4FD] text-[#0D62B2]"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {user.role.replace(/_/g, " ")}
                </span>
              </div>
            )}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                darkMode
                  ? "border-white/10 bg-white/5 text-slate-200 hover:bg-white/15"
                  : "border-slate-200 bg-white text-[#0B2C5F] shadow-xs hover:bg-slate-50"
              }`}
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`hidden items-center justify-center rounded-xl border transition-all duration-200 hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] lg:inline-flex ${
                darkMode
                  ? "border-white/10 bg-white/[0.06] text-slate-300 hover:border-sky-400/30 hover:bg-white/12 hover:text-white"
                  : "border-slate-200/90 bg-white text-slate-600 shadow-[0_4px_12px_-6px_rgba(11,44,95,0.2)] hover:border-[#0D62B2]/35 hover:text-[#0B2C5F]"
              } ${isCompact ? "h-9 w-9" : "h-8 w-8 shrink-0"}`}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen aria-hidden="true" className="h-4 w-4" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Elevated Sculpted Group Trays with Distinct Group Accent Colors */}
        <nav
          aria-label="Admin workspace navigation"
          className={`flex-1 overflow-y-auto py-3.5 ${
            darkMode ? "admin-dark-scroll" : ""
          } ${isCompact ? "space-y-2.5 px-2" : "space-y-3 px-3"}`}
        >
          {navGroups.map((grp, grpIdx) => {
            const isOpen = isCompact ? true : openGroups[grp.group] !== false;
            const groupPendingCount = grp.items.reduce((sum, it) => sum + (it.badge ?? 0), 0);

            return (
              <div
                key={grp.group}
                className={
                  isCompact
                    ? ""
                    : "admin-nav-group-tray rounded-2xl p-2 transition-colors"
                }
              >
                {isCompact ? (
                  grpIdx > 0 && (
                    <div
                      aria-hidden="true"
                      className={`mx-auto mb-2.5 h-[2px] w-5 rounded-full ${grp.accent.divider}`}
                    />
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleGroup(grp.group)}
                    aria-expanded={isOpen}
                    className={`group flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                      isOpen ? "mb-1.5" : ""
                    } ${
                      darkMode ? "hover:bg-white/[0.05]" : "hover:bg-white/75"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full shadow-xs ${grp.accent.dot}`}
                      />
                      <span
                        className={`text-[10.5px] font-extrabold uppercase tracking-[0.14em] ${grp.accent.headerText}`}
                      >
                        {grp.group}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {!isOpen && groupPendingCount > 0 && (
                        <span
                          className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] font-bold ${grp.accent.badgeRest}`}
                        >
                          {groupPendingCount}
                        </span>
                      )}
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          darkMode ? "text-slate-400" : "text-slate-400"
                        } ${isOpen ? "rotate-0" : "-rotate-90"}`}
                      />
                    </span>
                  </button>
                )}

                {isOpen && (
                  <div className={isCompact ? "space-y-1.5" : "space-y-1"}>
                    {grp.items.map((item) => {
                      const active = activeTab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setActiveTab(item.key)}
                          title={isCompact ? item.label : undefined}
                          aria-label={isCompact ? item.label : undefined}
                          aria-current={active ? "page" : undefined}
                          className={
                            isCompact
                              ? `relative mx-auto flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                                  active ? grp.accent.activePill : grp.accent.hoverItem
                                }`
                              : `flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-all duration-200 hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                                  active ? grp.accent.activePill : grp.accent.hoverItem
                                }`
                          }
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                active ? grp.accent.iconWrapActive : grp.accent.iconWrapRest
                              }`}
                            >
                              <item.icon
                                aria-hidden="true"
                                className={`h-4 w-4 shrink-0 ${
                                  active ? grp.accent.iconActive : grp.accent.iconRest
                                }`}
                              />
                            </span>
                            {!isCompact && <span className="truncate">{item.label}</span>}
                          </span>

                          {isCompact && item.badge !== undefined && item.badge > 0 && (
                            <span
                              aria-hidden="true"
                              className={`absolute right-1.5 top-1.5 h-2 w-2 rounded-full ring-2 ${
                                darkMode ? "ring-[#0D1B33]" : "ring-white"
                              } ${grp.accent.dot}`}
                            />
                          )}

                          {!isCompact && item.badge !== undefined && (
                            <span
                              className={`tabular-nums shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                                active ? grp.accent.badgeActive : grp.accent.badgeRest
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    );
  };

  const meta = TAB_META[activeTab];

  return (
    <div className={`admin-portal-root flex min-h-screen ${darkMode ? "admin-dark" : ""}`}>
      {/* Skip to Main Content Link */}
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-[#0B2C5F] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#22A7E0]"
      >
        Skip to workspace content
      </a>

      {/* Desktop Floating 3D Elevated Card Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 p-3 pr-1.5 transition-[width] duration-300 lg:block ${
          sidebarCollapsed ? "w-[92px]" : "w-[280px]"
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
          className="fixed inset-0 z-60 flex lg:hidden"
        >
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#041128]/55 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] py-2 pr-2 shadow-2xl">
            {sidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Executive Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Tactile Command Header Bar */}
        <header className="admin-header-bar sticky top-0 z-30 px-4 py-3 sm:px-7">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 lg:flex-nowrap">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B2C5F] shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] lg:hidden"
              >
                <Menu aria-hidden="true" className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-extrabold tracking-tight text-[#0B2C5F] sm:text-xl">
                  {meta.title}
                </h1>
                <p className="truncate text-xs text-slate-600">{meta.subtitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-nowrap">
              {/* Command Palette Search Trigger */}
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-slate-600 shadow-[0_4px_12px_-8px_rgba(11,44,95,0.2)] transition-all duration-200 hover:-translate-y-[1px] hover:border-[#0D62B2]/40 hover:bg-white hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                <Search aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                <span className="hidden 2xl:inline">Search portal…</span>
                <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 sm:inline">
                  Ctrl&nbsp;K
                </kbd>
              </button>

              {/* Time Range Filter (visible on Analytics Overview) */}
              {activeTab === "overview" && (
                <div
                  role="group"
                  aria-label="Analytics time range"
                  className="hidden items-center rounded-xl border border-slate-200/90 bg-[#F4F7FB] p-0.5 text-xs font-bold sm:inline-flex"
                >
                  {(
                    [
                      { id: "7d", label: "7D" },
                      { id: "30d", label: "30D" },
                      { id: "all", label: "All" },
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={range === r.id}
                      onClick={() => setRange(r.id)}
                      className={`rounded-lg px-2 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                        range === r.id
                          ? "bg-white text-[#0B2C5F] shadow-xs"
                          : "text-slate-600 hover:text-[#0B2C5F]"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Export CSV */}
              {activeTab === "overview" && (
                <button
                  type="button"
                  onClick={handleQuickExportOverview}
                  title="Export Operations Summary CSV"
                  className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-[#0B2C5F] shadow-[0_4px_12px_-8px_rgba(11,44,95,0.2)] transition-all duration-200 hover:-translate-y-[1px] hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] xl:inline-flex"
                >
                  <FileDown aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                  <span>CSV</span>
                </button>
              )}

              {/* Tactile Dark / Light Mode Toggle */}
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-pressed={darkMode}
                aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-2.5 text-xs font-bold text-[#0B2C5F] shadow-[0_4px_12px_-8px_rgba(11,44,95,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:border-[#0D62B2]/40 hover:bg-[#F4F8FD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                {darkMode ? (
                  <>
                    <Sun aria-hidden="true" className="h-4 w-4 text-amber-400" />
                    <span className="hidden md:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                    <span className="hidden md:inline">Dark</span>
                  </>
                )}
              </button>

              {/* Public Site Quick Button */}
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                title="Open Public Website"
                aria-label="Open Public Website"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-[#0B2C5F] shadow-[0_4px_12px_-8px_rgba(11,44,95,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:border-[#0D62B2]/40 hover:bg-[#F4F8FD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                <Globe aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
              </Link>

              {/* Compact Profile Icon Trigger & Account Dropdown */}
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Account profile menu"
                  title={`${activeAccount?.fullName ?? user.name} (${user.role.replace(/_/g, " ")})`}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B2C5F] via-[#0D62B2] to-[#22A7E0] text-white shadow-[0_8px_18px_-8px_rgba(13,98,178,0.58),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-200 hover:-translate-y-[1px] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2"
                >
                  <User aria-hidden="true" className="h-4 w-4" />
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ${
                      darkMode ? "ring-[#091427]" : "ring-white"
                    } ${
                      storageMode === "postgresql" ? "bg-emerald-500" : "bg-amber-400"
                    }`}
                  />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Admin account options"
                    className="admin-dropdown-surface absolute right-0 z-50 mt-2.5 w-76 origin-top-right rounded-2xl p-2.5"
                  >
                    {/* Profile Card Header */}
                    <div className="flex items-center gap-3 rounded-xl bg-[#F4F8FD] p-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B2C5F] via-[#0D62B2] to-[#22A7E0] text-xs font-extrabold text-white shadow-sm">
                        {userInitials}
                      </div>
                      <div className="min-w-0 flex-1 leading-tight">
                        <p className="truncate text-xs font-extrabold text-[#0B2C5F]">
                          {activeAccount?.fullName ?? user.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                          {activeAccount?.email ?? user.email}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#0D62B2]">
                            {activeAccount?.employeeId ?? "NDU-HQ-001"}
                          </span>
                          <span className="rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[9.5px] font-extrabold tracking-wider text-[#0D62B2]">
                            {user.role.replace(/_/g, " ")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Storage Engine Indicator */}
                    <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-100 bg-[#F8FAFC] px-3 py-2 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                        <Database aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                        Storage Engine
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold ${
                          storageMode === "postgresql"
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${
                            storageMode === "postgresql"
                              ? "bg-emerald-500"
                              : "bg-amber-400"
                          }`}
                        />
                        {storageMode === "postgresql" ? "PostgreSQL Active" : "Dev Preview"}
                      </span>
                    </div>

                    {/* Account & Navigation Actions */}
                    <div className="mt-2 space-y-1 border-t border-slate-100 pt-2">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setActiveTab("accounts");
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-[#F4F8FD] hover:text-[#0B2C5F]"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <UserCog aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                          Account Settings
                        </span>
                        <span className="rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[10px] font-bold text-[#0D62B2]">
                          {teamAccounts.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setActiveTab("settings");
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-[#F4F8FD] hover:text-[#0B2C5F]"
                      >
                        <Settings aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                        Site Settings
                      </button>

                      <Link
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#F4F8FD] hover:text-[#0B2C5F]"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Globe aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                          Public Website
                        </span>
                        <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
                      </Link>
                    </div>

                    {/* Sign Out */}
                    <div className="mt-2 border-t border-slate-100 pt-2">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          void handleLogout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                      >
                        <LogOut aria-hidden="true" className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main id="admin-main" className="mx-auto w-full max-w-7xl flex-1 space-y-5 p-4 sm:p-7">
          {storageMode === "dev-preview" && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/90 bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
              <span>
                <strong>Development Preview Mode:</strong> Running on in-memory store. Connect
                PostgreSQL in <code className="rounded bg-amber-100 px-1.5 py-0.5">.env</code> and
                run <code className="rounded bg-amber-100 px-1.5 py-0.5">npm run db:push</code> for
                persistent storage.
              </span>
              <span className="font-bold text-amber-800">Signed in as {user.email}</span>
            </div>
          )}

          {/* Accessible Live Toast Banner */}
          <div aria-live="polite" aria-atomic="true">
            {toast && (
              <div
                role={toast.type === "error" ? "alert" : "status"}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-bold shadow-xs ${
                  toast.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                  {toast.message}
                </span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {activeTab === "overview" && (
            <AdminAnalyticsOverview
              range={range}
              jobs={jobs}
              applications={applications}
              inquiries={inquiries}
              certificates={certificates}
              aiKnowledge={aiKnowledge}
              aiChatLogs={aiChatLogs}
              auditLogs={auditLogs}
              isSuperAdmin={user.role === "SUPER_ADMIN"}
              onNavigateTab={setActiveTab}
              onFilterInquiries={(query) => {
                setInquirySearchSeed(query);
                setActiveTab("inquiries");
              }}
              onQuickInquiryStatus={handleInquiryStatus}
              onQuickApplicantStatus={(id, st) => handleApplicantUpdate(id, st)}
              onQuickJobStatus={handleJobStatusChange}
              onPromoteAiLog={promoteChatLogToKnowledge}
            />
          )}

          {activeTab === "approvals" && (
            <AdminApprovalCenter
              companyName={settings.companyName}
              inquiries={inquiries}
              applications={applications}
              jobs={jobs}
              aiChatLogs={aiChatLogs}
              onUpdateInquiryStatus={handleInquiryStatus}
              onUpdateApplicant={handleApplicantUpdate}
              onUpdateJobStatus={handleJobStatusChange}
              onPromoteAiLog={promoteChatLogToKnowledge}
              onResolveAiLog={handleResolveChatLog}
              onRequestConfirm={setConfirmState}
            />
          )}

          {activeTab === "inquiries" && (
            <InquiriesTab
              key={`inq-${inquirySearchSeed}`}
              companyName={settings.companyName}
              inquiries={inquiries}
              initialSearch={inquirySearchSeed}
              onUpdateStatus={handleInquiryStatus}
            />
          )}

          {activeTab === "applicants" && (
            <ApplicantsTab
              applications={applications}
              onUpdateApplicant={handleApplicantUpdate}
            />
          )}

          {activeTab === "jobs" && (
            <JobsTab
              jobs={jobs}
              busy={busy}
              showCreateDrawer={showJobDrawer}
              setShowCreateDrawer={setShowJobDrawer}
              onCreateJob={handleCreateJob}
              onUpdateStatus={handleJobStatusChange}
              onDeleteJob={handleDeleteJob}
              onRequestConfirm={setConfirmState}
            />
          )}

          {activeTab === "articles" && (
            <AdminArticlesTab
              onNotify={notify}
              onRequestConfirm={setConfirmState}
            />
          )}

          {activeTab === "certificates" && (
            <CertificatesTab
              certificates={certificates}
              busy={busy}
              onCreateCertificate={handleCreateCertificate}
              onUpdateStatus={handleCertificateStatus}
              onDeleteCertificate={handleDeleteCertificate}
              onRequestConfirm={setConfirmState}
              onCopySuccess={(msg) => notify("success", msg)}
            />
          )}

          {activeTab === "ai" && (
            <AiTrainingTab
              aiKnowledge={aiKnowledge}
              aiChatLogs={aiChatLogs}
              busy={busy}
              showKbDrawer={showKbDrawer}
              setShowKbDrawer={setShowKbDrawer}
              promotingLogId={promotingLogId}
              kbForm={kbForm}
              setKbForm={setKbForm}
              onCreateKnowledge={handleCreateAiKnowledge}
              onToggleKnowledgeActive={handleToggleKnowledgeActive}
              onDeleteKnowledge={handleDeleteKnowledge}
              onPromoteLog={promoteChatLogToKnowledge}
              onResolveLog={handleResolveChatLog}
              onRefresh={refreshAiData}
              onRequestConfirm={setConfirmState}
            />
          )}

          {activeTab === "accounts" && (
            <AdminAccountsTab
              currentUser={user}
              onNotify={notify}
              onRequestConfirm={setConfirmState}
            />
          )}

          {activeTab === "settings" && (
            <SettingsTab
              settings={settings}
              savedSnapshot={savedSettings}
              setSettings={setSettings}
              busy={busy}
              onSave={handleSaveSettings}
              onNotify={notify}
            />
          )}

          {activeTab === "audit" && user.role === "SUPER_ADMIN" && (
            <AuditTab auditLogs={auditLogs} onRefresh={refreshAuditLogs} />
          )}
        </main>
      </div>

      {/* Global Keyboard Command Palette (Ctrl+K) */}
      <AdminCommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        items={commandItems}
      />

      {/* Global Non-Blocking Confirmation Modal */}
      <AdminConfirmModal
        state={confirmState}
        busy={busy}
        onClose={() => setConfirmState(null)}
      />
    </div>
  );
}
