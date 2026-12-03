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
  ExternalLink,
  FileDown,
  Inbox,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  ShieldAlert,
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

const VALID_TABS: AdminTabKey[] = [
  "overview",
  "approvals",
  "inquiries",
  "applicants",
  "jobs",
  "certificates",
  "ai",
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
  certificates: {
    title: "Certificates Registry",
    subtitle: "Official trade survey certificates & live public verification",
  },
  ai: {
    title: "NDU AI Training & Logs",
    subtitle: "Knowledge base documents & visitor conversation telemetry",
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
      notify("success", `Knowledge “${data.entry.title}” is now live in NDU AI.`);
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
      iconRest: string;
      iconActive: string;
      activePill: string;
      badgeBg: string;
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
        dot: "bg-sky-400",
        headerText: "text-sky-300/90",
        iconRest: "text-sky-300",
        iconActive: "text-[#0D62B2]",
        activePill: "bg-white text-[#0B2C5F] shadow-[0_6px_18px_-6px_rgba(4,17,40,0.45)] ring-1 ring-sky-200/70",
        badgeBg: "bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/30",
        divider: "bg-sky-400/50",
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
        dot: "bg-emerald-400",
        headerText: "text-emerald-300/90",
        iconRest: "text-emerald-300",
        iconActive: "text-emerald-700",
        activePill: "bg-white text-[#0B2C5F] shadow-[0_6px_18px_-6px_rgba(4,17,40,0.45)] ring-1 ring-emerald-200/70",
        badgeBg: "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-400/30",
        divider: "bg-emerald-400/50",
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
        dot: "bg-amber-400",
        headerText: "text-amber-300/90",
        iconRest: "text-amber-300",
        iconActive: "text-amber-700",
        activePill: "bg-white text-[#0B2C5F] shadow-[0_6px_18px_-6px_rgba(4,17,40,0.45)] ring-1 ring-amber-200/70",
        badgeBg: "bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/30",
        divider: "bg-amber-400/50",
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
        dot: "bg-rose-400",
        headerText: "text-rose-300/90",
        iconRest: "text-rose-300",
        iconActive: "text-rose-700",
        activePill: "bg-white text-[#0B2C5F] shadow-[0_6px_18px_-6px_rgba(4,17,40,0.45)] ring-1 ring-rose-200/70",
        badgeBg: "bg-rose-400/20 text-rose-200 ring-1 ring-rose-400/30",
        divider: "bg-rose-400/50",
      },
      items: [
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
      <div className="flex h-full flex-col bg-gradient-to-b from-[#071E42] via-[#0A2756] to-[#061838] text-white">
        {/* Symmetrical Brand Header (Stacked Dead-Center When Collapsed, Split Row When Expanded) */}
        <div
          className={`border-b border-white/10 ${
            isCompact
              ? "flex flex-col items-center gap-3 px-2 py-4"
              : "flex items-center justify-between gap-2 px-4 py-4"
          }`}
        >
          <div className={`flex min-w-0 items-center ${isCompact ? "justify-center" : "gap-2.5"}`}>
            <img
              src="/images/brand/logo-mark-dark.webp"
              alt="PT. Neo Dinamika Usaha"
              width={42}
              height={28}
              className={`${isCompact ? "h-6" : "h-5.5"} w-auto shrink-0 object-contain`}
            />
            {!isCompact && (
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[11.5px] font-extrabold tracking-wide text-white">
                  Command Portal
                </p>
                <span className="mt-0.5 inline-block rounded bg-white/10 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider text-sky-300">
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
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-blue-100 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`hidden items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-blue-200 transition-colors hover:border-white/20 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 lg:inline-flex ${
                isCompact ? "h-9 w-9" : "h-8 w-8 shrink-0"
              }`}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen aria-hidden="true" className="h-4 w-4" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Grouped Dropdown Navigation with Distinct Group Accent Colors */}
        <nav
          aria-label="Admin workspace navigation"
          className={`admin-dark-scroll flex-1 overflow-y-auto py-4 ${
            isCompact ? "space-y-2.5 px-2" : "space-y-3.5 px-3"
          }`}
        >
          {navGroups.map((grp, grpIdx) => {
            const isOpen = isCompact ? true : openGroups[grp.group] !== false;
            const groupPendingCount = grp.items.reduce((sum, it) => sum + (it.badge ?? 0), 0);

            return (
              <div key={grp.group}>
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
                    className="group mb-1 flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${grp.accent.dot}`}
                      />
                      <span
                        className={`text-[10.5px] font-extrabold uppercase tracking-[0.15em] ${grp.accent.headerText}`}
                      >
                        {grp.group}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {!isOpen && groupPendingCount > 0 && (
                        <span className="tabular-nums rounded-full bg-white/10 px-1.5 py-0.2 text-[10px] font-bold text-white/80">
                          {groupPendingCount}
                        </span>
                      )}
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 text-blue-200/65 transition-transform duration-200 ${
                          isOpen ? "rotate-0" : "-rotate-90"
                        }`}
                      />
                    </span>
                  </button>
                )}

                {isOpen && (
                  <div className={isCompact ? "space-y-1.5" : "space-y-1 pl-1"}>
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
                              ? `relative mx-auto flex h-10 w-10 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                                  active
                                    ? grp.accent.activePill
                                    : "text-blue-100/80 hover:bg-white/10 hover:text-white"
                                }`
                              : `flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                                  active
                                    ? grp.accent.activePill
                                    : "text-blue-100/85 hover:bg-white/[0.08] hover:text-white"
                                }`
                          }
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <item.icon
                              aria-hidden="true"
                              className={`h-4 w-4 shrink-0 ${
                                active ? grp.accent.iconActive : grp.accent.iconRest
                              }`}
                            />
                            {!isCompact && <span className="truncate">{item.label}</span>}
                          </span>

                          {isCompact && item.badge !== undefined && item.badge > 0 && (
                            <span
                              aria-hidden="true"
                              className={`absolute right-1.5 top-1.5 h-2 w-2 rounded-full ring-2 ring-[#071E42] ${grp.accent.dot}`}
                            />
                          )}

                          {!isCompact && item.badge !== undefined && (
                            <span
                              className={`tabular-nums shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                                active ? "bg-[#EBF3FA] text-[#0B2C5F]" : grp.accent.badgeBg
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

        {/* Redesigned Harmonious Executive Sidebar Footer */}
        <div
          className={`border-t border-white/10 bg-[#05142E]/45 ${
            isCompact ? "flex flex-col items-center gap-2 px-2 py-3.5" : "space-y-2.5 p-3.5"
          }`}
        >
          {/* Compact Admin Profile + Live DB Dot */}
          {isCompact ? (
            <div
              title={`${user.name} (${storageMode === "postgresql" ? "PostgreSQL Active" : "Dev Preview"})`}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-xs font-extrabold text-white ring-1 ring-white/12"
            >
              {userInitials}
              <span
                aria-hidden="true"
                className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#061838] ${
                  storageMode === "postgresql" ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-2xl bg-white/[0.06] p-2.5 ring-1 ring-white/10">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D62B2] to-[#22A7E0] text-xs font-extrabold text-white shadow-xs">
                {userInitials}
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-xs font-bold text-white">{user.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-[10.5px] text-blue-200/80">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      storageMode === "postgresql" ? "bg-emerald-400" : "bg-amber-400"
                    }`}
                  />
                  <span className="truncate">
                    {storageMode === "postgresql" ? "PostgreSQL Active" : "Dev Preview Store"}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Clean Symmetric Utility Controls */}
          <div className={isCompact ? "flex flex-col items-center gap-1.5" : "grid grid-cols-2 gap-2"}>
            <Link
              href="/"
              title="Public Website"
              aria-label={isCompact ? "Open Public Website" : undefined}
              className={
                isCompact
                  ? "flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-blue-100 ring-1 ring-white/10 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  : "flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.07] px-2.5 py-2 text-[11.5px] font-semibold text-blue-100 ring-1 ring-white/10 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              }
            >
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-sky-300" />
              {!isCompact && <span>Public Site</span>}
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Sign Out"
              aria-label={isCompact ? "Sign Out" : undefined}
              className={
                isCompact
                  ? "flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-blue-100 ring-1 ring-white/10 transition-colors hover:bg-rose-500/20 hover:text-rose-200 hover:ring-rose-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                  : "flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.07] px-2.5 py-2 text-[11.5px] font-semibold text-blue-100 ring-1 ring-white/10 transition-colors hover:bg-rose-500/20 hover:text-rose-200 hover:ring-rose-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
              }
            >
              <LogOut aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-rose-300" />
              {!isCompact && <span>Sign Out</span>}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const meta = TAB_META[activeTab];

  return (
    <div className="flex min-h-screen bg-[#F4F7FB] text-[#0B1F3A]">
      {/* Skip to Main Content Link */}
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-[#0B2C5F] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#22A7E0]"
      >
        Skip to workspace content
      </a>

      {/* Desktop Collapsible Navy Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:block ${
          sidebarCollapsed ? "w-[78px]" : "w-68"
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div role="dialog" aria-modal="true" aria-label="Mobile menu" className="fixed inset-0 z-60 flex lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#041128]/55 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Executive Light Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Frosted Glass Command Bar */}
        <header className="glass-header sticky top-0 z-30 border-b border-slate-200/90 px-4 py-3.5 sm:px-7">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] lg:hidden"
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

            <div className="flex flex-wrap items-center gap-2">
              {/* Command Palette Search Trigger */}
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-[#0D62B2]/40 hover:bg-white hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                <Search aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                <span className="hidden sm:inline">Search portal…</span>
                <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 md:inline">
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
                      className={`rounded-lg px-2.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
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
                  className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] md:inline-flex"
                >
                  <FileDown aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                  Export CSV
                </button>
              )}

              {/* Primary CTA */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("jobs");
                  setShowJobDrawer(true);
                }}
                className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2"
              >
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Posting</span>
              </button>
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
