"use client";

import React, { useMemo, useState } from "react";
import {
  Anchor,
  ArrowUpRight,
  BadgeCheck,
  BotMessageSquare,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Inbox,
  ShieldCheck,
  Users,
} from "lucide-react";
import type {
  AiChatLogDTO,
  AiKnowledgeEntryDTO,
  ApplicationStatus,
  AuditLogDTO,
  InquiryStatus,
  JobApplicationDTO,
  JobPostingDTO,
  JobStatus,
  SurveyCertificateDTO,
  SurveyInquiryDTO,
} from "@/lib/types";
import type { AdminTabKey, AnalyticsRange } from "@/components/admin/admin-types";
import {
  formatAdminDateTime,
  formatAdminNumber,
  isWithinRange,
} from "@/components/admin/admin-types";
import { StatusBadge, TactileKpiCard } from "@/components/admin/AdminPrimitives";

interface AdminAnalyticsOverviewProps {
  range: AnalyticsRange;
  jobs: JobPostingDTO[];
  applications: JobApplicationDTO[];
  inquiries: SurveyInquiryDTO[];
  certificates: SurveyCertificateDTO[];
  aiKnowledge: AiKnowledgeEntryDTO[];
  aiChatLogs: AiChatLogDTO[];
  auditLogs: AuditLogDTO[];
  isSuperAdmin: boolean;
  onNavigateTab: (tab: AdminTabKey) => void;
  onFilterInquiries: (query: string) => void;
  onQuickInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onQuickApplicantStatus: (id: string, status: ApplicationStatus) => Promise<void>;
  onQuickJobStatus: (id: string, status: JobStatus) => Promise<void>;
  onPromoteAiLog: (log: AiChatLogDTO) => void;
}

type ChartMode = "service" | "port" | "trend";
type FunnelMode = "inquiries" | "recruitment";

export function AdminAnalyticsOverview({
  range,
  jobs,
  applications,
  inquiries,
  certificates,
  aiKnowledge,
  aiChatLogs,
  auditLogs,
  isSuperAdmin,
  onNavigateTab,
  onFilterInquiries,
  onQuickInquiryStatus,
  onQuickApplicantStatus,
  onQuickJobStatus,
  onPromoteAiLog,
}: AdminAnalyticsOverviewProps) {
  const [chartMode, setChartMode] = useState<ChartMode>("service");
  const [funnelMode, setFunnelMode] = useState<FunnelMode>("inquiries");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const rangedInquiries = useMemo(
    () => inquiries.filter((i) => isWithinRange(i.createdAt, range)),
    [inquiries, range]
  );
  const rangedApplications = useMemo(
    () => applications.filter((a) => isWithinRange(a.createdAt, range)),
    [applications, range]
  );
  const rangedChatLogs = useMemo(
    () => aiChatLogs.filter((l) => isWithinRange(l.createdAt, range)),
    [aiChatLogs, range]
  );

  const pendingInquiries = useMemo(
    () => inquiries.filter((i) => i.status === "NEW"),
    [inquiries]
  );
  const pendingApplicants = useMemo(
    () => applications.filter((a) => a.status === "NEW" || a.status === "REVIEWING"),
    [applications]
  );
  const draftJobs = useMemo(() => jobs.filter((j) => j.status === "DRAFT"), [jobs]);
  const unansweredLogs = useMemo(
    () => aiChatLogs.filter((l) => l.wasUnanswered && !l.resolved),
    [aiChatLogs]
  );

  const totalPendingApprovals =
    pendingInquiries.length +
    pendingApplicants.length +
    draftJobs.length +
    unansweredLogs.length;

  const validCertCount = useMemo(
    () => certificates.filter((c) => c.status === "VALID").length,
    [certificates]
  );
  const validCertPct =
    certificates.length > 0 ? Math.round((validCertCount / certificates.length) * 1000) / 10 : 100;

  const aiTotal = rangedChatLogs.length;
  const aiUnanswered = rangedChatLogs.filter((l) => l.wasUnanswered && !l.resolved).length;
  const aiResolvedPct =
    aiTotal > 0 ? Math.round(((aiTotal - aiUnanswered) / aiTotal) * 1000) / 10 : 100;

  const activePipelineCount = rangedInquiries.filter(
    (i) => i.status === "NEW" || i.status === "CONTACTED" || i.status === "QUOTED"
  ).length;

  // Service Demand breakdown
  const serviceBars = useMemo(() => {
    const map = new Map<string, { count: number; ports: Set<string> }>();
    const source = rangedInquiries.length > 0 ? rangedInquiries : inquiries;
    for (const inq of source) {
      const entry = map.get(inq.serviceType) ?? { count: 0, ports: new Set<string>() };
      entry.count += 1;
      if (inq.portLocation) entry.ports.add(inq.portLocation);
      map.set(inq.serviceType, entry);
    }
    return Array.from(map.entries())
      .map(([name, info]) => ({
        name,
        count: info.count,
        detail: Array.from(info.ports).slice(0, 2).join(" · ") || "Nationwide",
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [rangedInquiries, inquiries]);

  // Port Load breakdown
  const portBars = useMemo(() => {
    const map = new Map<string, { count: number; services: Set<string> }>();
    const source = rangedInquiries.length > 0 ? rangedInquiries : inquiries;
    for (const inq of source) {
      const port = inq.portLocation.split(",")[0]?.trim() || inq.portLocation;
      const entry = map.get(port) ?? { count: 0, services: new Set<string>() };
      entry.count += 1;
      entry.services.add(inq.serviceType);
      map.set(port, entry);
    }
    return Array.from(map.entries())
      .map(([name, info]) => ({
        name,
        count: info.count,
        detail: Array.from(info.services).slice(0, 2).join(" · "),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [rangedInquiries, inquiries]);

  // 6-bucket operational activity trend (Inquiries + Applicants + AI Queries)
  const trendSeries = useMemo(() => {
    const labels = ["P-5", "P-4", "P-3", "P-2", "P-1", "Now"];
    const bucketCounts = [0, 0, 0, 0, 0, 0];
    const now = Date.now();
    const spanDays = range === "7d" ? 7 : range === "30d" ? 30 : 90;
    const bucketMs = (spanDays * 24 * 60 * 60 * 1000) / 6;

    const allTimestamps = [
      ...inquiries.map((i) => i.createdAt),
      ...applications.map((a) => a.createdAt),
      ...aiChatLogs.map((l) => l.createdAt),
    ];

    for (const iso of allTimestamps) {
      const diff = now - new Date(iso).getTime();
      if (Number.isNaN(diff) || diff < 0) {
        bucketCounts[5] += 1;
        continue;
      }
      const idx = Math.max(0, Math.min(5, 5 - Math.floor(diff / bucketMs)));
      bucketCounts[idx] += 1;
    }

    return labels.map((label, idx) => ({
      label,
      value: bucketCounts[idx],
    }));
  }, [inquiries, applications, aiChatLogs, range]);

  const funnelStages = useMemo(() => {
    if (funnelMode === "inquiries") {
      const s = rangedInquiries.length > 0 ? rangedInquiries : inquiries;
      return [
        {
          label: "New",
          count: s.filter((i) => i.status === "NEW").length,
          color: "bg-[#0B2C5F]",
        },
        {
          label: "Contacted",
          count: s.filter((i) => i.status === "CONTACTED").length,
          color: "bg-[#0D62B2]",
        },
        {
          label: "Quoted",
          count: s.filter((i) => i.status === "QUOTED").length,
          color: "bg-[#22A7E0]",
        },
        {
          label: "Completed",
          count: s.filter((i) => i.status === "COMPLETED").length,
          color: "bg-emerald-500",
        },
      ];
    }
    const a = rangedApplications.length > 0 ? rangedApplications : applications;
    return [
      {
        label: "New",
        count: a.filter((x) => x.status === "NEW").length,
        color: "bg-[#0B2C5F]",
      },
      {
        label: "Reviewing",
        count: a.filter((x) => x.status === "REVIEWING").length,
        color: "bg-[#0D62B2]",
      },
      {
        label: "Interview",
        count: a.filter((x) => x.status === "INTERVIEW").length,
        color: "bg-[#22A7E0]",
      },
      {
        label: "Offered",
        count: a.filter((x) => x.status === "OFFERED").length,
        color: "bg-emerald-500",
      },
    ];
  }, [funnelMode, rangedInquiries, inquiries, rangedApplications, applications]);

  const funnelTotal = Math.max(
    1,
    funnelStages.reduce((acc, st) => acc + st.count, 0)
  );

  // Urgent Approval Action Queue Preview (Top 4)
  const urgentItems = useMemo(() => {
    const list: Array<{
      id: string;
      kind: "inquiry" | "applicant" | "job" | "ai";
      title: string;
      meta: string;
      badge: string;
      primaryLabel: string;
      onPrimary: () => void;
      onInspect: () => void;
    }> = [];

    for (const inq of pendingInquiries.slice(0, 2)) {
      list.push({
        id: `inq-${inq.id}`,
        kind: "inquiry",
        title: `${inq.companyName} — ${inq.serviceType}`,
        meta: `${inq.portLocation}${inq.vesselName ? ` · ${inq.vesselName}` : ""}`,
        badge: "INQUIRY",
        primaryLabel: "Approve",
        onPrimary: () => void onQuickInquiryStatus(inq.id, "CONTACTED"),
        onInspect: () => onNavigateTab("approvals"),
      });
    }

    for (const app of pendingApplicants.slice(0, 2)) {
      list.push({
        id: `app-${app.id}`,
        kind: "applicant",
        title: `${app.fullName} — ${app.jobTitle ?? "Applicant"}`,
        meta: `${app.currentLocation} · ${app.yearsExperience} yrs exp${app.cvStorageKey ? " · CV PDF" : ""}`,
        badge: "APPLICANT",
        primaryLabel: "Interview",
        onPrimary: () => void onQuickApplicantStatus(app.id, "INTERVIEW"),
        onInspect: () => onNavigateTab("approvals"),
      });
    }

    for (const job of draftJobs.slice(0, 1)) {
      list.push({
        id: `job-${job.id}`,
        kind: "job",
        title: job.title,
        meta: `${job.department} · ${job.location}`,
        badge: "DRAFT JOB",
        primaryLabel: "Publish",
        onPrimary: () => void onQuickJobStatus(job.id, "PUBLISHED"),
        onInspect: () => onNavigateTab("approvals"),
      });
    }

    for (const log of unansweredLogs.slice(0, 2)) {
      list.push({
        id: `ai-${log.id}`,
        kind: "ai",
        title: `“${log.question}”`,
        meta: `Unanswered AI query · ${formatAdminDateTime(log.createdAt)}`,
        badge: "AI GAP",
        primaryLabel: "Train AI",
        onPrimary: () => onPromoteAiLog(log),
        onInspect: () => onNavigateTab("ai"),
      });
    }

    return list.slice(0, 4);
  }, [
    pendingInquiries,
    pendingApplicants,
    draftJobs,
    unansweredLogs,
    onQuickInquiryStatus,
    onQuickApplicantStatus,
    onQuickJobStatus,
    onPromoteAiLog,
    onNavigateTab,
  ]);

  // SVG Area Trend geometry
  const trendChart = useMemo(() => {
    const w = 480;
    const h = 160;
    const padX = 24;
    const padY = 18;
    const maxVal = Math.max(...trendSeries.map((p) => p.value), 4);
    const points = trendSeries.map((pt, idx) => {
      const x = padX + (idx / Math.max(1, trendSeries.length - 1)) * (w - padX * 2);
      const y = h - padY - (pt.value / maxVal) * (h - padY * 2);
      return { ...pt, x, y };
    });
    const line = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    const area = `${line} L ${points[points.length - 1].x.toFixed(1)} ${h - padY} L ${points[0].x.toFixed(1)} ${h - padY} Z`;
    return { w, h, padY, points, line, area };
  }, [trendSeries]);

  const activeBars = chartMode === "service" ? serviceBars : portBars;
  const maxBar = Math.max(...activeBars.map((b) => b.count), 1);

  return (
    <div className="space-y-6">
      {/* Row 1: 4 Tactile 3D KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TactileKpiCard
          label="Pending Approvals"
          value={formatAdminNumber(totalPendingApprovals)}
          badge={totalPendingApprovals > 0 ? "Needs action" : "All clear"}
          badgeTone={totalPendingApprovals > 0 ? "amber" : "emerald"}
          subtext="Across all queues"
          icon={ClipboardCheck}
          onClick={() => onNavigateTab("approvals")}
        />
        <TactileKpiCard
          label="Active Survey Pipeline"
          value={formatAdminNumber(activePipelineCount)}
          badge={`${formatAdminNumber(inquiries.length)} total`}
          badgeTone="ocean"
          subtext="Nationwide ports"
          sparkline={trendSeries.map((t) => Math.max(1, t.value))}
          icon={Inbox}
          onClick={() => onNavigateTab("inquiries")}
        />
        <TactileKpiCard
          label="Verified Certificates"
          value={formatAdminNumber(validCertCount)}
          badge={`${validCertPct}% Valid`}
          badgeTone="emerald"
          subtext={`${formatAdminNumber(certificates.length)} registered`}
          icon={BadgeCheck}
          onClick={() => onNavigateTab("certificates")}
        />
        <TactileKpiCard
          label="Neo Assistance AI"
          value={`${aiResolvedPct}%`}
          badge={`${aiKnowledge.filter((k) => k.isActive).length} KB docs`}
          badgeTone={aiUnanswered > 0 ? "amber" : "ocean"}
          subtext={`${formatAdminNumber(aiTotal)} queries`}
          icon={BotMessageSquare}
          onClick={() => onNavigateTab("ai")}
        />
      </div>

      {/* Row 2: Asymmetric 7:5 Bento (Interactive Analytics Chart + Approval Action Center) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: Interactive Demand & Activity Analytics */}
        <section className="card-executive flex min-w-0 flex-col justify-between rounded-2xl p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-[#0B2C5F]">
                Survey Demand &amp; Operations Analytics
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Click any bar to cross-filter Survey Inquiries, or switch to Activity Trend.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Chart view mode"
              className="inline-flex rounded-xl border border-slate-200/90 bg-[#F4F7FB] p-1 text-xs font-bold"
            >
              {(
                [
                  { id: "service", label: "By Service" },
                  { id: "port", label: "By Port" },
                  { id: "trend", label: "Trend" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={chartMode === tab.id}
                  onClick={() => {
                    setChartMode(tab.id);
                    setHoveredIdx(null);
                  }}
                  className={`rounded-lg px-3 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                    chartMode === tab.id
                      ? "bg-white text-[#0B2C5F] shadow-xs"
                      : "text-slate-600 hover:text-[#0B2C5F]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex-1">
            {chartMode === "trend" ? (
              <div className="relative">
                <svg
                  viewBox={`0 0 ${trendChart.w} ${trendChart.h + 22}`}
                  className="h-52 w-full overflow-visible"
                  role="img"
                  aria-label="Operational activity trend chart"
                >
                  <defs>
                    <linearGradient id="nduTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22A7E0" stopOpacity="0.34" />
                      <stop offset="65%" stopColor="#0D62B2" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#0D62B2" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Soft horizontal gridlines */}
                  {[0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = trendChart.padY + ratio * (trendChart.h - trendChart.padY * 2);
                    return (
                      <line
                        key={ratio}
                        x1="16"
                        x2={trendChart.w - 16}
                        y1={y}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeDasharray="3 3"
                      />
                    );
                  })}

                  <path d={trendChart.area} fill="url(#nduTrendFill)" />
                  <path
                    d={trendChart.line}
                    fill="none"
                    stroke="#0D62B2"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {trendChart.points.map((pt, idx) => {
                    const active = hoveredIdx === idx;
                    return (
                      <g key={pt.label}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={active ? 12 : 8}
                          fill="#22A7E0"
                          fillOpacity={active ? 0.24 : 0}
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={active ? 5 : 3.8}
                          fill={active ? "#0B2C5F" : "#FFFFFF"}
                          stroke="#0D62B2"
                          strokeWidth="2.2"
                          role="button"
                          tabIndex={0}
                          aria-label={`${pt.label}: ${pt.value} events`}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          onFocus={() => setHoveredIdx(idx)}
                          onBlur={() => setHoveredIdx(null)}
                          className="cursor-pointer outline-none focus-visible:stroke-[#0B2C5F] focus-visible:stroke-[3]"
                        />
                        <text
                          x={pt.x}
                          y={trendChart.h + 10}
                          textAnchor="middle"
                          fill="#475569"
                          fontSize="11"
                          fontWeight="600"
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-100 bg-[#F8FAFC] px-4 py-2.5 text-xs">
                  <span className="font-semibold text-slate-600">
                    {hoveredIdx !== null
                      ? `Period ${trendChart.points[hoveredIdx].label}:`
                      : "Combined Activity (Inquiries + Applicants + AI):"}
                  </span>
                  <span className="tabular-nums font-extrabold text-[#0B2C5F]">
                    {hoveredIdx !== null
                      ? `${formatAdminNumber(trendChart.points[hoveredIdx].value)} interactions`
                      : `${formatAdminNumber(inquiries.length + applications.length + aiChatLogs.length)} total records`}
                  </span>
                </div>
              </div>
            ) : activeBars.length === 0 ? (
              <div className="flex h-48 items-center justify-center rounded-xl bg-[#F8FAFC] text-xs text-slate-500">
                No inquiry data recorded yet.
              </div>
            ) : (
              <div className="space-y-3.5">
                {activeBars.map((bar, idx) => {
                  const pct = Math.max(12, Math.round((bar.count / maxBar) * 100));
                  const barTone =
                    idx === 0
                      ? "bg-[#0B2C5F]"
                      : idx === 1
                      ? "bg-[#0D62B2]"
                      : "bg-[#22A7E0]";
                  return (
                    <button
                      key={bar.name}
                      type="button"
                      onClick={() => onFilterInquiries(bar.name)}
                      className="group block w-full rounded-xl p-2 text-left transition-colors hover:bg-[#F4F8FD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                    >
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="min-w-0 truncate font-bold text-[#0B2C5F] group-hover:text-[#0D62B2]">
                          {bar.name}
                        </span>
                        <span className="tabular-nums shrink-0 font-extrabold text-[#0B2C5F]">
                          {formatAdminNumber(bar.count)}{" "}
                          <span className="font-medium text-slate-500">
                            {bar.count === 1 ? "request" : "requests"}
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${barTone} transition-transform duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1 truncate text-[11px] text-slate-500">{bar.detail}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right 5 Cols: Approval Center — Action Required (Mercury/Linear Style) */}
        <section className="card-executive flex min-w-0 flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#0B2C5F]">
                Approval Center — Action Required
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                High-priority operational items awaiting your decision.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("approvals")}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EBF3FA] px-3 py-1 text-xs font-bold text-[#0D62B2] transition-colors hover:bg-[#0D62B2] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
            >
              View All
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 flex-1 divide-y divide-slate-100">
            {urgentItems.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center text-center">
                <CheckCircle2 aria-hidden="true" className="h-8 w-8 text-emerald-500" />
                <p className="mt-2 text-sm font-bold text-[#0B2C5F]">All queues caught up</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  No pending inquiries, applicants, or unanswered AI prompts.
                </p>
              </div>
            ) : (
              urgentItems.map((item) => {
                const Icon =
                  item.kind === "inquiry"
                    ? Anchor
                    : item.kind === "applicant"
                    ? Users
                    : item.kind === "job"
                    ? Briefcase
                    : BotMessageSquare;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FC] text-[#0D62B2]">
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#0B2C5F]">{item.title}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-600">{item.meta}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={item.onPrimary}
                        className="rounded-lg bg-[#0B2C5F] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#0D62B2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                      >
                        {item.primaryLabel}
                      </button>
                      <button
                        type="button"
                        onClick={item.onInspect}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0D62B2]/40 hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Row 3: Pipeline Funnel + Recent Security Audit */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 6 Cols: Clean Single-Label Pipeline Funnel */}
        <section className="card-executive min-w-0 rounded-2xl p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#0B2C5F]">
                Operations Pipeline Funnel
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Stage distribution across active corporate workflows.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-[#F4F7FB] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setFunnelMode("inquiries")}
                className={`rounded-lg px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                  funnelMode === "inquiries"
                    ? "bg-white text-[#0B2C5F] shadow-xs"
                    : "text-slate-600"
                }`}
              >
                Inquiries
              </button>
              <button
                type="button"
                onClick={() => setFunnelMode("recruitment")}
                className={`rounded-lg px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                  funnelMode === "recruitment"
                    ? "bg-white text-[#0B2C5F] shadow-xs"
                    : "text-slate-600"
                }`}
              >
                Recruitment
              </button>
            </div>
          </div>

          {/* Stacked Bar */}
          <div className="mt-5 flex h-3.5 w-full gap-1 overflow-hidden rounded-full bg-slate-100 p-0.5">
            {funnelStages.map((stage) => {
              const widthPct = Math.max(stage.count > 0 ? 12 : 4, (stage.count / funnelTotal) * 100);
              return (
                <div
                  key={stage.label}
                  className={`h-full rounded-full ${stage.color}`}
                  style={{ width: `${widthPct}%` }}
                  title={`${stage.label}: ${stage.count}`}
                />
              );
            })}
          </div>

          {/* Single Clean Metric Legend Row */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {funnelStages.map((stage) => {
              const share = Math.round((stage.count / funnelTotal) * 100);
              return (
                <div
                  key={stage.label}
                  className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3"
                >
                  <div className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${stage.color}`} />
                    <span className="truncate text-[11px] font-bold text-slate-600">
                      {stage.label}
                    </span>
                  </div>
                  <p className="tabular-nums mt-1.5 text-xl font-extrabold text-[#0B2C5F]">
                    {formatAdminNumber(stage.count)}
                  </p>
                  <p className="tabular-nums text-[11px] text-slate-500">{share}% share</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right 6 Cols: Recent Security Audit & Governance Pulse */}
        <section className="card-executive min-w-0 rounded-2xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#0B2C5F]">
                Recent Governance &amp; Audit Activity
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Real-time trace of approvals, auth events, and registry updates.
              </p>
            </div>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => onNavigateTab("audit")}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#0D62B2] hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                Full Trail
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {auditLogs.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-4 text-xs text-slate-600">
              <ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-[#0D62B2]" />
              <span>
                Security telemetry active (scrypt KDF, HttpOnly HMAC sessions, CSRF Origin guard,
                and PDF magic-byte validation).
              </span>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="pb-2.5 pr-3">Time</th>
                    <th className="pb-2.5 pr-3">Actor</th>
                    <th className="pb-2.5 pr-3">Action</th>
                    <th className="pb-2.5 text-right">Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.slice(0, 5).map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8FAFC]">
                      <td className="tabular-nums whitespace-nowrap py-2.5 pr-3 text-[11px] text-slate-500">
                        {formatAdminDateTime(log.createdAt)}
                      </td>
                      <td className="max-w-[140px] truncate py-2.5 pr-3 font-semibold text-[#0B2C5F]">
                        {log.actorEmail ?? "System"}
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-[#0D62B2]">
                        {log.action.replace(/_/g, " ")}
                      </td>
                      <td className="py-2.5 text-right">
                        <StatusBadge status={log.resourceType} tone="ocean" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
