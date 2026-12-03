"use client";

import React, { useMemo, useState } from "react";
import {
  Anchor,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Download,
  Eye,
  MessageCircle,
  Search,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import type {
  AiChatLogDTO,
  ApplicationStatus,
  InquiryStatus,
  JobApplicationDTO,
  JobPostingDTO,
  JobStatus,
  SurveyInquiryDTO,
} from "@/lib/types";
import type { ConfirmDialogState } from "@/components/admin/admin-types";
import {
  ADMIN_INPUT_CLASS,
  buildWhatsAppDispatchUrl,
  formatAdminDateTime,
} from "@/components/admin/admin-types";
import {
  AdminSlideOver,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";

interface AdminApprovalCenterProps {
  companyName: string;
  inquiries: SurveyInquiryDTO[];
  applications: JobApplicationDTO[];
  jobs: JobPostingDTO[];
  aiChatLogs: AiChatLogDTO[];
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onUpdateApplicant: (
    id: string,
    status: ApplicationStatus,
    internalNotes?: string
  ) => Promise<void>;
  onUpdateJobStatus: (id: string, status: JobStatus) => Promise<void>;
  onPromoteAiLog: (log: AiChatLogDTO) => void;
  onResolveAiLog: (id: string, resolved: boolean) => Promise<void>;
  onRequestConfirm: (dialog: ConfirmDialogState) => void;
}

type ReviewTarget =
  | { kind: "inquiry"; data: SurveyInquiryDTO }
  | { kind: "applicant"; data: JobApplicationDTO }
  | { kind: "job"; data: JobPostingDTO }
  | null;

/**
 * Dual-Track Approval Center — Strictly separated into 2 distinct operational lanes:
 * 1. Left Track: Client & Operations Queue (New Survey Inquiries + Unanswered NDU AI Client Queries)
 * 2. Right Track: HR & Recruitment Queue (Job Applicants + Draft Vacancies)
 * Eliminates mixed-list chaos while keeping 1-click approvals & slide-over inspection fast.
 */
export function AdminApprovalCenter({
  companyName,
  inquiries,
  applications,
  jobs,
  aiChatLogs,
  onUpdateInquiryStatus,
  onUpdateApplicant,
  onUpdateJobStatus,
  onPromoteAiLog,
  onResolveAiLog,
  onRequestConfirm,
}: AdminApprovalCenterProps) {
  const [opsSearch, setOpsSearch] = useState("");
  const [opsFilter, setOpsFilter] = useState<"all" | "inquiries" | "ai">("all");

  const [hrSearch, setHrSearch] = useState("");
  const [hrFilter, setHrFilter] = useState<"all" | "applicants" | "jobs">("all");

  const [reviewTarget, setReviewTarget] = useState<ReviewTarget>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const pendingInquiries = useMemo(
    () => inquiries.filter((i) => i.status === "NEW"),
    [inquiries]
  );
  const unansweredAi = useMemo(
    () => aiChatLogs.filter((l) => l.wasUnanswered && !l.resolved),
    [aiChatLogs]
  );

  const pendingApplicants = useMemo(
    () => applications.filter((a) => a.status === "NEW" || a.status === "REVIEWING"),
    [applications]
  );
  const draftJobs = useMemo(() => jobs.filter((j) => j.status === "DRAFT"), [jobs]);

  const qOps = opsSearch.trim().toLowerCase();
  const filteredInquiries = useMemo(
    () =>
      pendingInquiries.filter(
        (i) =>
          !qOps ||
          i.companyName.toLowerCase().includes(qOps) ||
          i.serviceType.toLowerCase().includes(qOps) ||
          i.portLocation.toLowerCase().includes(qOps) ||
          i.contactName.toLowerCase().includes(qOps)
      ),
    [pendingInquiries, qOps]
  );
  const filteredAi = useMemo(
    () => unansweredAi.filter((l) => !qOps || l.question.toLowerCase().includes(qOps)),
    [unansweredAi, qOps]
  );

  const qHr = hrSearch.trim().toLowerCase();
  const filteredApplicants = useMemo(
    () =>
      pendingApplicants.filter(
        (a) =>
          !qHr ||
          a.fullName.toLowerCase().includes(qHr) ||
          (a.jobTitle ?? "").toLowerCase().includes(qHr) ||
          a.currentLocation.toLowerCase().includes(qHr)
      ),
    [pendingApplicants, qHr]
  );
  const filteredJobs = useMemo(
    () =>
      draftJobs.filter(
        (j) =>
          !qHr ||
          j.title.toLowerCase().includes(qHr) ||
          j.department.toLowerCase().includes(qHr) ||
          j.location.toLowerCase().includes(qHr)
      ),
    [draftJobs, qHr]
  );

  const opsTotal = pendingInquiries.length + unansweredAi.length;
  const hrTotal = pendingApplicants.length + draftJobs.length;

  const opsVisible =
    (opsFilter === "all" || opsFilter === "inquiries" ? filteredInquiries.length : 0) +
    (opsFilter === "all" || opsFilter === "ai" ? filteredAi.length : 0);

  const hrVisible =
    (hrFilter === "all" || hrFilter === "applicants" ? filteredApplicants.length : 0) +
    (hrFilter === "all" || hrFilter === "jobs" ? filteredJobs.length : 0);

  function openApplicantReview(app: JobApplicationDTO) {
    setNotesDraft(app.internalNotes ?? "");
    setReviewTarget({ kind: "applicant", data: app });
  }

  return (
    <div className="space-y-5">
      {/* Compact Top Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card-executive flex items-center justify-between gap-4 rounded-2xl border-l-4 border-l-[#0D62B2] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FC] text-[#0D62B2]">
              <Anchor aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0D62B2]">
                Queue 1 · Client Operations
              </p>
              <p className="truncate text-xs text-slate-600">
                New Survey Inquiries &amp; NDU AI Client Gaps
              </p>
            </div>
          </div>
          <span className="tabular-nums shrink-0 rounded-full bg-[#0B2C5F] px-3 py-1 text-sm font-extrabold text-white">
            {opsTotal}
          </span>
        </div>

        <div className="card-executive flex items-center justify-between gap-4 rounded-2xl border-l-4 border-l-emerald-600 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Users aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Queue 2 · HR &amp; Recruitment
              </p>
              <p className="truncate text-xs text-slate-600">
                Candidate Applications &amp; Draft Job Vacancies
              </p>
            </div>
          </div>
          <span className="tabular-nums shrink-0 rounded-full bg-emerald-700 px-3 py-1 text-sm font-extrabold text-white">
            {hrTotal}
          </span>
        </div>
      </div>

      {/* 2 Dedicated Independent Approval Columns (Side-by-Side on XL, Clean Stacked Below) */}
      <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
        {/* =========================================================
            LIST 1: CLIENT OPERATIONS & AI QUEUE
           ========================================================= */}
        <section
          aria-labelledby="approval-lane-ops"
          className="card-executive flex flex-col overflow-hidden rounded-2xl"
        >
          <div className="border-b border-slate-100 bg-gradient-to-r from-[#F4F9FF] to-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0D62B2]" aria-hidden="true" />
                <h2 id="approval-lane-ops" className="text-base font-extrabold text-[#0B2C5F]">
                  Client Operations &amp; AI Queue
                </h2>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
                {(
                  [
                    { id: "all", label: `All (${opsTotal})` },
                    { id: "inquiries", label: `Inquiries (${pendingInquiries.length})` },
                    { id: "ai", label: `AI (${unansweredAi.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setOpsFilter(t.id)}
                    className={`rounded-md px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                      opsFilter === t.id
                        ? "bg-[#0B2C5F] text-white"
                        : "text-slate-600 hover:text-[#0B2C5F]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mt-3">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                aria-label="Search client operations queue"
                value={opsSearch}
                onChange={(e) => setOpsSearch(e.target.value)}
                placeholder="Search company, port, service, or AI question…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8.5 pr-3 text-xs text-[#0B1F3A] placeholder-slate-400 transition-colors focus:border-[#0D62B2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]/25"
              />
            </div>
          </div>

          <div
            data-lenis-prevent
            className="max-h-[620px] divide-y divide-slate-100 overflow-y-auto p-4"
          >
            {opsVisible === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 aria-hidden="true" className="h-8 w-8 text-emerald-500" />
                <p className="mt-2.5 text-sm font-extrabold text-[#0B2C5F]">
                  Client operations queue clear
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  All survey requests and client AI queries have been handled.
                </p>
              </div>
            ) : (
              <>
                {(opsFilter === "all" || opsFilter === "inquiries") &&
                  filteredInquiries.map((inq) => (
                    <article
                      key={`lane-inq-${inq.id}`}
                      className="space-y-3 py-4 first:pt-1 last:pb-1"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge status="NEW" label="Inquiry" tone="amber" />
                            <span className="rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-[11px] font-bold text-[#0D62B2]">
                              {inq.serviceType}
                            </span>
                            <span className="tabular-nums text-[11px] text-slate-500">
                              {formatAdminDateTime(inq.createdAt)}
                            </span>
                          </div>
                          <h3 className="mt-1.5 truncate text-sm font-extrabold text-[#0B2C5F]">
                            {inq.companyName} — {inq.contactName}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-600">
                            Port: <strong>{inq.portLocation}</strong>
                            {inq.vesselName ? ` · ${inq.vesselName}` : ""}
                            {inq.estimatedDate ? ` · ETA ${inq.estimatedDate}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void onUpdateInquiryStatus(inq.id, "CONTACTED")}
                          className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0]"
                        >
                          <Check aria-hidden="true" className="h-3.5 w-3.5" />
                          Approve &amp; Contact
                        </button>
                        <button
                          type="button"
                          onClick={() => void onUpdateInquiryStatus(inq.id, "QUOTED")}
                          className="rounded-lg border border-[#0D62B2]/30 bg-[#EBF3FA] px-2.5 py-1.5 text-xs font-bold text-[#0B2C5F] transition-colors hover:bg-[#0D62B2] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                        >
                          Quote
                        </button>
                        <a
                          href={buildWhatsAppDispatchUrl(inq, companyName)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
                        >
                          <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
                          WA
                        </a>
                        <button
                          type="button"
                          onClick={() => setReviewTarget({ kind: "inquiry", data: inq })}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0D62B2]/40 hover:text-[#0B2C5F]"
                        >
                          <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                          Inspect
                        </button>
                      </div>
                    </article>
                  ))}

                {(opsFilter === "all" || opsFilter === "ai") &&
                  filteredAi.map((log) => (
                    <article
                      key={`lane-ai-${log.id}`}
                      className="space-y-3 py-4 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status="UNANSWERED" label="NDU AI Gap" tone="amber" />
                          <span className="tabular-nums text-[11px] text-slate-500">
                            {formatAdminDateTime(log.createdAt)}
                          </span>
                        </div>
                        <h3 className="mt-1.5 flex items-start gap-2 text-sm font-extrabold text-[#0B2C5F]">
                          <Sparkles
                            aria-hidden="true"
                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                          />
                          <span>&ldquo;{log.question}&rdquo;</span>
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onPromoteAiLog(log)}
                          className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition-opacity hover:opacity-95"
                        >
                          <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                          Train AI
                        </button>
                        <button
                          type="button"
                          onClick={() => void onResolveAiLog(log.id, true)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Dismiss
                        </button>
                      </div>
                    </article>
                  ))}
              </>
            )}
          </div>
        </section>

        {/* =========================================================
            LIST 2: HR & RECRUITMENT APPROVAL QUEUE
           ========================================================= */}
        <section
          aria-labelledby="approval-lane-hr"
          className="card-executive flex flex-col overflow-hidden rounded-2xl"
        >
          <div className="border-b border-slate-100 bg-gradient-to-r from-emerald-50/60 to-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                <h2 id="approval-lane-hr" className="text-base font-extrabold text-[#0B2C5F]">
                  HR &amp; Recruitment Queue
                </h2>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
                {(
                  [
                    { id: "all", label: `All (${hrTotal})` },
                    { id: "applicants", label: `Candidates (${pendingApplicants.length})` },
                    { id: "jobs", label: `Drafts (${draftJobs.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setHrFilter(t.id)}
                    className={`rounded-md px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      hrFilter === t.id
                        ? "bg-emerald-700 text-white"
                        : "text-slate-600 hover:text-[#0B2C5F]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mt-3">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                aria-label="Search HR and recruitment queue"
                value={hrSearch}
                onChange={(e) => setHrSearch(e.target.value)}
                placeholder="Search candidate, role, department, or draft…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8.5 pr-3 text-xs text-[#0B1F3A] placeholder-slate-400 transition-colors focus:border-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/20"
              />
            </div>
          </div>

          <div
            data-lenis-prevent
            className="max-h-[620px] divide-y divide-slate-100 overflow-y-auto p-4"
          >
            {hrVisible === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 aria-hidden="true" className="h-8 w-8 text-emerald-500" />
                <p className="mt-2.5 text-sm font-extrabold text-[#0B2C5F]">
                  HR approval queue clear
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  No pending candidate applications or draft job postings awaiting sign-off.
                </p>
              </div>
            ) : (
              <>
                {(hrFilter === "all" || hrFilter === "applicants") &&
                  filteredApplicants.map((app) => (
                    <article
                      key={`lane-app-${app.id}`}
                      className="space-y-3 py-4 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={app.status} />
                          <span className="text-xs font-bold text-[#0D62B2]">
                            {app.jobTitle ?? "Candidate"}
                          </span>
                          <span className="tabular-nums text-[11px] text-slate-500">
                            {formatAdminDateTime(app.createdAt)}
                          </span>
                        </div>
                        <h3 className="mt-1.5 truncate text-sm font-extrabold text-[#0B2C5F]">
                          {app.fullName}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {app.currentLocation} ·{" "}
                          <span className="tabular-nums">{app.yearsExperience}</span> yrs exp ·{" "}
                          {app.email}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void onUpdateApplicant(app.id, "INTERVIEW")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                        >
                          <Check aria-hidden="true" className="h-3.5 w-3.5" />
                          Interview
                        </button>
                        <button
                          type="button"
                          onClick={() => openApplicantReview(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0D62B2]/40 hover:text-[#0B2C5F]"
                        >
                          <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                          Review &amp; Notes
                        </button>
                        {app.cvStorageKey && (
                          <a
                            href={`/api/applications/${app.id}/cv`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#0D62B2]/30 bg-[#EBF3FA] px-2.5 py-1.5 text-xs font-bold text-[#0B2C5F] hover:bg-[#0D62B2] hover:text-white"
                          >
                            <Download aria-hidden="true" className="h-3.5 w-3.5" />
                            CV
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onRequestConfirm({
                              title: `Reject ${app.fullName}?`,
                              description:
                                "This candidate will be marked as REJECTED and logged in the Security Audit trail.",
                              confirmLabel: "Confirm Reject",
                              tone: "danger",
                              onConfirm: () => onUpdateApplicant(app.id, "REJECTED"),
                            })
                          }
                          aria-label={`Reject ${app.fullName}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle aria-hidden="true" className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </article>
                  ))}

                {(hrFilter === "all" || hrFilter === "jobs") &&
                  filteredJobs.map((job) => (
                    <article
                      key={`lane-job-${job.id}`}
                      className="space-y-3 py-4 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status="DRAFT" label="Draft Vacancy" tone="amber" />
                          <span className="text-xs font-bold text-[#0D62B2]">{job.department}</span>
                        </div>
                        <h3 className="mt-1.5 flex items-center gap-2 truncate text-sm font-extrabold text-[#0B2C5F]">
                          <Briefcase aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0D62B2]" />
                          <span className="truncate">{job.title}</span>
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {job.location} · {job.employmentType.replace(/_/g, " ")} ·{" "}
                          {job.experienceLevel}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void onUpdateJobStatus(job.id, "PUBLISHED")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-emerald-800"
                        >
                          <Check aria-hidden="true" className="h-3.5 w-3.5" />
                          Approve &amp; Publish
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewTarget({ kind: "job", data: job })}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0D62B2]/40 hover:text-[#0B2C5F]"
                        >
                          <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                          Inspect
                        </button>
                      </div>
                    </article>
                  ))}
              </>
            )}
          </div>
        </section>
      </div>

      {/* Slide-Over Inspection & Internal Notes Drawer */}
      <AdminSlideOver
        open={reviewTarget !== null}
        title={
          reviewTarget?.kind === "inquiry"
            ? reviewTarget.data.companyName
            : reviewTarget?.kind === "applicant"
            ? reviewTarget.data.fullName
            : reviewTarget?.kind === "job"
            ? reviewTarget.data.title
            : ""
        }
        subtitle={
          reviewTarget?.kind === "inquiry"
            ? `${reviewTarget.data.serviceType} · ${reviewTarget.data.portLocation}`
            : reviewTarget?.kind === "applicant"
            ? `${reviewTarget.data.jobTitle ?? "Applicant"} · ${reviewTarget.data.currentLocation}`
            : reviewTarget?.kind === "job"
            ? `${reviewTarget.data.department} · ${reviewTarget.data.location}`
            : undefined
        }
        onClose={() => setReviewTarget(null)}
      >
        {reviewTarget?.kind === "inquiry" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-4 text-xs">
              <div>
                <p className="font-bold text-slate-500">Contact Person (PIC)</p>
                <p className="mt-0.5 font-bold text-[#0B2C5F]">{reviewTarget.data.contactName}</p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Status</p>
                <div className="mt-1">
                  <StatusBadge status={reviewTarget.data.status} />
                </div>
              </div>
              <div>
                <p className="font-bold text-slate-500">Email</p>
                <p className="mt-0.5 break-all font-semibold text-[#0D62B2]">
                  {reviewTarget.data.email}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Phone / WhatsApp</p>
                <p className="mt-0.5 font-semibold text-[#0B2C5F]">{reviewTarget.data.phone}</p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Vessel Name</p>
                <p className="mt-0.5 font-semibold text-[#0B2C5F]">
                  {reviewTarget.data.vesselName || "Not specified"}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Estimated Date / ETA</p>
                <p className="mt-0.5 font-semibold text-[#0B2C5F]">
                  {reviewTarget.data.estimatedDate || "Immediate / TBD"}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Cargo &amp; Scope Details
              </h3>
              <p className="mt-2 rounded-2xl border border-slate-200/80 bg-white p-4 text-sm leading-relaxed text-slate-700">
                {reviewTarget.data.message}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={async () => {
                  await onUpdateInquiryStatus(reviewTarget.data.id, "CONTACTED");
                  setReviewTarget(null);
                }}
                className="ndu-gradient-primary rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm"
              >
                Approve &amp; Mark Contacted
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onUpdateInquiryStatus(reviewTarget.data.id, "QUOTED");
                  setReviewTarget(null);
                }}
                className="rounded-xl border border-[#0D62B2]/30 bg-[#EBF3FA] px-4 py-2.5 text-xs font-bold text-[#0B2C5F]"
              >
                Mark Quoted
              </button>
              <a
                href={buildWhatsAppDispatchUrl(reviewTarget.data, companyName)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800"
              >
                <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
                Reply via WhatsApp
              </a>
            </div>
          </div>
        )}

        {reviewTarget?.kind === "applicant" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-4 text-xs">
              <div>
                <p className="font-bold text-slate-500">Email</p>
                <p className="mt-0.5 break-all font-semibold text-[#0D62B2]">
                  {reviewTarget.data.email}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Phone</p>
                <p className="mt-0.5 font-semibold text-[#0B2C5F]">{reviewTarget.data.phone}</p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Experience</p>
                <p className="mt-0.5 tabular-nums font-semibold text-[#0B2C5F]">
                  {reviewTarget.data.yearsExperience} years
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Current Stage</p>
                <div className="mt-1">
                  <StatusBadge status={reviewTarget.data.status} />
                </div>
              </div>
            </div>

            {reviewTarget.data.cvStorageKey && (
              <a
                href={`/api/applications/${reviewTarget.data.id}/cv`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#0D62B2]/30 bg-[#EBF3FA] px-4 py-2.5 text-xs font-bold text-[#0B2C5F] transition-colors hover:bg-[#0D62B2] hover:text-white"
              >
                <Download aria-hidden="true" className="h-4 w-4" />
                Download Verified CV PDF ({reviewTarget.data.cvOriginalName ?? "Resume.pdf"})
              </a>
            )}

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Cover Letter &amp; Experience Summary
              </h3>
              <p className="mt-2 rounded-2xl border border-slate-200/80 bg-white p-4 text-sm leading-relaxed text-slate-700">
                {reviewTarget.data.coverLetter}
              </p>
            </div>

            <div>
              <label
                htmlFor="approval-internal-notes"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Internal HR Review Notes (Private)
              </label>
              <textarea
                id="approval-internal-notes"
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Record interview impressions, certification checks, or deployment readiness…"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={savingNotes}
                onClick={async () => {
                  setSavingNotes(true);
                  try {
                    await onUpdateApplicant(reviewTarget.data.id, "INTERVIEW", notesDraft);
                    setReviewTarget(null);
                  } finally {
                    setSavingNotes(false);
                  }
                }}
                className="ndu-gradient-primary rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50"
              >
                {savingNotes ? "Saving…" : "Approve for Interview"}
              </button>
              <button
                type="button"
                disabled={savingNotes}
                onClick={async () => {
                  setSavingNotes(true);
                  try {
                    await onUpdateApplicant(reviewTarget.data.id, "OFFERED", notesDraft);
                    setReviewTarget(null);
                  } finally {
                    setSavingNotes(false);
                  }
                }}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 disabled:opacity-50"
              >
                Approve Offer
              </button>
              <button
                type="button"
                disabled={savingNotes}
                onClick={async () => {
                  setSavingNotes(true);
                  try {
                    await onUpdateApplicant(
                      reviewTarget.data.id,
                      reviewTarget.data.status,
                      notesDraft
                    );
                    setReviewTarget(null);
                  } finally {
                    setSavingNotes(false);
                  }
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 disabled:opacity-50"
              >
                Save Notes Only
              </button>
            </div>
          </div>
        )}

        {reviewTarget?.kind === "job" && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-700">{reviewTarget.data.summary}</p>
            <div className="rounded-2xl border border-slate-100 bg-[#F8FAFC] p-4 text-xs">
              <p className="font-bold text-[#0B2C5F]">Key Responsibilities</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-600">
                {reviewTarget.data.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="flex gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={async () => {
                  await onUpdateJobStatus(reviewTarget.data.id, "PUBLISHED");
                  setReviewTarget(null);
                }}
                className="ndu-gradient-primary rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm"
              >
                Approve &amp; Publish Vacancy
              </button>
            </div>
          </div>
        )}
      </AdminSlideOver>
    </div>
  );
}
