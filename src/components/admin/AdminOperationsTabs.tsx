"use client";

import React, { useMemo, useState } from "react";
import {
  Briefcase,
  Download,
  Eye,
  FileDown,
  Inbox,
  Mail,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import type {
  ApplicationStatus,
  EmploymentType,
  InquiryStatus,
  JobApplicationDTO,
  JobPostingDTO,
  JobStatus,
  SurveyInquiryDTO,
} from "@/lib/types";
import type { ConfirmDialogState } from "@/components/admin/admin-types";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  buildWhatsAppDispatchUrl,
  exportRowsToCsv,
  formatAdminDateTime,
} from "@/components/admin/admin-types";
import {
  AdminEmptyState,
  AdminSlideOver,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";

/* =========================================================
   1. SURVEY INQUIRIES TAB
   ========================================================= */
export function InquiriesTab({
  companyName,
  inquiries,
  initialSearch = "",
  onUpdateStatus,
}: {
  companyName: string;
  inquiries: SurveyInquiryDTO[];
  initialSearch?: string;
  onUpdateStatus: (id: string, status: InquiryStatus) => Promise<void>;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const matchStatus = statusFilter === "ALL" || inq.status === statusFilter;
      const matchQ =
        !q ||
        inq.companyName.toLowerCase().includes(q) ||
        inq.contactName.toLowerCase().includes(q) ||
        inq.serviceType.toLowerCase().includes(q) ||
        inq.portLocation.toLowerCase().includes(q) ||
        (inq.vesselName ?? "").toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [inquiries, search, statusFilter]);

  function handleExportCsv() {
    exportRowsToCsv(
      `ndu-survey-inquiries-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Created At",
        "Status",
        "Company",
        "PIC",
        "Email",
        "Phone",
        "Service",
        "Port",
        "Vessel",
        "ETA",
        "Message",
      ],
      filtered.map((i) => [
        i.createdAt,
        i.status,
        i.companyName,
        i.contactName,
        i.email,
        i.phone,
        i.serviceType,
        i.portLocation,
        i.vesselName ?? "",
        i.estimatedDate ?? "",
        i.message,
      ])
    );
  }

  return (
    <div className="space-y-5">
      <div className="card-executive rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2C5F]">Incoming Survey Inquiries</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Manage maritime survey requests, dispatch via 1-click WhatsApp, or export monthly logs.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
          >
            <FileDown aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
            Export CSV ({filtered.length})
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search survey inquiries"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, service, port, vessel…"
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0B1F3A] placeholder-slate-400 transition-colors focus:border-[#0D62B2] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]/25"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "NEW", "CONTACTED", "QUOTED", "COMPLETED", "ARCHIVED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                  statusFilter === st
                    ? "bg-[#0B2C5F] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:text-[#0B2C5F]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          icon={Inbox}
          title="No matching survey inquiries"
          description="Try clearing your search filter or wait for new client inquiries from the Homepage."
        />
      ) : (
        <div className="space-y-3.5">
          {filtered.map((inq) => (
            <article key={inq.id} className="card-executive space-y-3.5 rounded-2xl p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={inq.status} />
                    <span className="rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-[11px] font-bold text-[#0D62B2]">
                      {inq.serviceType}
                    </span>
                    <span className="tabular-nums text-[11px] text-slate-500">
                      {formatAdminDateTime(inq.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-2 truncate text-base font-extrabold text-[#0B2C5F]">
                    {inq.companyName} — {inq.contactName}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Port: <strong>{inq.portLocation}</strong>
                    {inq.vesselName ? ` · Vessel: ${inq.vesselName}` : ""}
                    {inq.estimatedDate ? ` · ETA: ${inq.estimatedDate}` : ""}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0D62B2]">
                    {inq.email} · {inq.phone}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href={buildWhatsAppDispatchUrl(inq, companyName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
                    WA Dispatch
                  </a>
                  <a
                    href={`mailto:${inq.email}?subject=${encodeURIComponent(
                      `Re: ${inq.serviceType} — ${inq.portLocation} (${companyName})`
                    )}`}
                    aria-label={`Email ${inq.contactName}`}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:border-[#0D62B2]/40 hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                  >
                    <Mail aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                  <select
                    aria-label={`Status for ${inq.companyName}`}
                    value={inq.status}
                    onChange={(e) => void onUpdateStatus(inq.id, e.target.value as InquiryStatus)}
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="QUOTED">QUOTED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>

              <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-slate-700">
                {inq.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   2. JOB APPLICANTS TAB (with Editable Internal HR Notes Drawer)
   ========================================================= */
export function ApplicantsTab({
  applications,
  onUpdateApplicant,
}: {
  applications: JobApplicationDTO[];
  onUpdateApplicant: (
    id: string,
    status: ApplicationStatus,
    internalNotes?: string
  ) => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedApp, setSelectedApp] = useState<JobApplicationDTO | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      const matchStatus = statusFilter === "ALL" || a.status === statusFilter;
      const matchQ =
        !q ||
        a.fullName.toLowerCase().includes(q) ||
        (a.jobTitle ?? "").toLowerCase().includes(q) ||
        a.currentLocation.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [applications, search, statusFilter]);

  function handleExportCsv() {
    exportRowsToCsv(
      `ndu-applicants-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Applied At",
        "Status",
        "Candidate",
        "Role",
        "Email",
        "Phone",
        "Location",
        "Years Exp",
        "Internal Notes",
      ],
      filtered.map((a) => [
        a.createdAt,
        a.status,
        a.fullName,
        a.jobTitle ?? "",
        a.email,
        a.phone,
        a.currentLocation,
        a.yearsExperience,
        a.internalNotes ?? "",
      ])
    );
  }

  return (
    <div className="space-y-5">
      <div className="card-executive rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2C5F]">Job Applicants Pipeline</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Review candidate dossiers, record private HR notes, and download verified CV PDFs.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
          >
            <FileDown aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
            Export CSV ({filtered.length})
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search job applicants"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, role, location, email…"
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0B1F3A] placeholder-slate-400 transition-colors focus:border-[#0D62B2] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]/25"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "NEW", "REVIEWING", "INTERVIEW", "OFFERED", "REJECTED"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  aria-pressed={statusFilter === st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                    statusFilter === st
                      ? "bg-[#0B2C5F] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:text-[#0B2C5F]"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          icon={Users}
          title="No candidates match this filter"
          description="Adjust your search or status filter, or check back as applications arrive from /careers."
        />
      ) : (
        <div className="space-y-3.5">
          {filtered.map((app) => (
            <article key={app.id} className="card-executive space-y-3 rounded-2xl p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={app.status} />
                    <span className="text-xs font-bold text-[#0D62B2]">{app.jobTitle}</span>
                    <span className="tabular-nums text-[11px] text-slate-500">
                      {formatAdminDateTime(app.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 truncate text-base font-extrabold text-[#0B2C5F]">
                    {app.fullName}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {app.email} · {app.phone} · {app.currentLocation} ·{" "}
                    <span className="tabular-nums">{app.yearsExperience}</span> yrs exp
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedApp(app);
                      setNotesDraft(app.internalNotes ?? "");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0D62B2]/40 hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                  >
                    <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                    Dossier &amp; Notes
                  </button>
                  {app.cvStorageKey && (
                    <a
                      href={`/api/applications/${app.id}/cv`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D62B2]/30 bg-[#EBF3FA] px-3 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:bg-[#0D62B2] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                    >
                      <Download aria-hidden="true" className="h-3.5 w-3.5" />
                      CV PDF
                    </a>
                  )}
                  <select
                    aria-label={`Selection stage for ${app.fullName}`}
                    value={app.status}
                    onChange={(e) =>
                      void onUpdateApplicant(
                        app.id,
                        e.target.value as ApplicationStatus,
                        app.internalNotes ?? undefined
                      )
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="NEW">NEW</option>
                    <option value="REVIEWING">REVIEWING</option>
                    <option value="INTERVIEW">INTERVIEW</option>
                    <option value="OFFERED">OFFERED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>

              <p className="line-clamp-2 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-xs leading-relaxed text-slate-700">
                {app.coverLetter}
              </p>

              {app.internalNotes && (
                <p className="text-xs text-[#0D62B2]">
                  <strong>HR Note:</strong> {app.internalNotes}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <AdminSlideOver
        open={selectedApp !== null}
        title={selectedApp?.fullName ?? ""}
        subtitle={
          selectedApp ? `${selectedApp.jobTitle ?? "Applicant"} · ${selectedApp.email}` : undefined
        }
        onClose={() => setSelectedApp(null)}
      >
        {selectedApp && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-4 text-xs">
              <div>
                <p className="font-bold text-slate-500">Location</p>
                <p className="mt-0.5 font-bold text-[#0B2C5F]">{selectedApp.currentLocation}</p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Phone</p>
                <p className="mt-0.5 font-bold text-[#0B2C5F]">{selectedApp.phone}</p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Experience</p>
                <p className="mt-0.5 tabular-nums font-bold text-[#0B2C5F]">
                  {selectedApp.yearsExperience} years
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-500">Stage</p>
                <div className="mt-1">
                  <StatusBadge status={selectedApp.status} />
                </div>
              </div>
            </div>

            {selectedApp.portfolioUrl && (
              <a
                href={selectedApp.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-bold text-[#0D62B2] underline"
              >
                Open LinkedIn / Portfolio
              </a>
            )}

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Cover Letter
              </h3>
              <p className="mt-2 whitespace-pre-line rounded-2xl border border-slate-200/80 bg-white p-4 text-sm leading-relaxed text-slate-700">
                {selectedApp.coverLetter}
              </p>
            </div>

            <div>
              <label
                htmlFor="applicant-drawer-notes"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Internal HR Notes
              </label>
              <textarea
                id="applicant-drawer-notes"
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Write interview scorecard notes or hiring manager feedback…"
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
                    await onUpdateApplicant(selectedApp.id, selectedApp.status, notesDraft);
                    setSelectedApp(null);
                  } finally {
                    setSavingNotes(false);
                  }
                }}
                className="ndu-gradient-primary rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50"
              >
                {savingNotes ? "Saving…" : "Save HR Notes"}
              </button>
              {selectedApp.cvStorageKey && (
                <a
                  href={`/api/applications/${selectedApp.id}/cv`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D62B2]/30 bg-[#EBF3FA] px-4 py-2.5 text-xs font-bold text-[#0B2C5F]"
                >
                  <Download aria-hidden="true" className="h-3.5 w-3.5" />
                  Download CV PDF
                </a>
              )}
            </div>
          </div>
        )}
      </AdminSlideOver>
    </div>
  );
}

/* =========================================================
   3. JOB POSTINGS TAB (with Slide-Over Create Form)
   ========================================================= */
export function JobsTab({
  jobs,
  busy,
  showCreateDrawer,
  setShowCreateDrawer,
  onCreateJob,
  onUpdateStatus,
  onDeleteJob,
  onRequestConfirm,
}: {
  jobs: JobPostingDTO[];
  busy: boolean;
  showCreateDrawer: boolean;
  setShowCreateDrawer: (open: boolean) => void;
  onCreateJob: (payload: {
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
  }) => Promise<boolean>;
  onUpdateStatus: (id: string, status: JobStatus) => Promise<void>;
  onDeleteJob: (id: string) => Promise<void>;
  onRequestConfirm: (dialog: ConfirmDialogState) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      const matchStatus = statusFilter === "ALL" || j.status === statusFilter;
      const matchQ =
        !q ||
        j.title.toLowerCase().includes(q) ||
        j.department.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [jobs, search, statusFilter]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await onCreateJob(jobForm);
    if (ok) {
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
      setShowCreateDrawer(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="card-executive rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2C5F]">Job Postings Management</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Publish, draft, or close recruitment openings live on /careers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateDrawer(true)}
            className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Create Vacancy
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search job postings"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, department, port…"
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0B1F3A] placeholder-slate-400 transition-colors focus:border-[#0D62B2] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]/25"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "PUBLISHED", "DRAFT", "CLOSED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                  statusFilter === st
                    ? "bg-[#0B2C5F] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:text-[#0B2C5F]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          icon={Briefcase}
          title="No job postings found"
          description="Create your first open position or adjust the status filter above."
          actionLabel="Create Vacancy"
          onAction={() => setShowCreateDrawer(true)}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((job) => (
            <article
              key={job.id}
              className="card-executive flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={job.status} />
                  <span className="text-xs font-bold text-[#0D62B2]">{job.department}</span>
                  <span className="tabular-nums text-xs text-slate-500">
                    · {job.applicationsCount ?? 0} applicants
                  </span>
                </div>
                <h3 className="mt-1.5 truncate text-base font-extrabold text-[#0B2C5F]">
                  {job.title}
                </h3>
                <p className="text-xs text-slate-600">
                  {job.location} · {job.employmentType.replace(/_/g, " ")} · {job.experienceLevel}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <select
                  aria-label={`Status for ${job.title}`}
                  value={job.status}
                  onChange={(e) => void onUpdateStatus(job.id, e.target.value as JobStatus)}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
                <button
                  type="button"
                  aria-label={`Delete ${job.title}`}
                  onClick={() =>
                    onRequestConfirm({
                      title: `Delete “${job.title}”?`,
                      description:
                        "Deleting this job posting will also remove associated candidate applications from this role. This cannot be undone.",
                      confirmLabel: "Delete Vacancy",
                      tone: "danger",
                      onConfirm: () => onDeleteJob(job.id),
                    })
                  }
                  className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Slide-Over Create Job Form */}
      <AdminSlideOver
        open={showCreateDrawer}
        title="Create New Job Vacancy"
        subtitle="Published postings appear immediately on /careers."
        onClose={() => setShowCreateDrawer(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="job-title" className="mb-1.5 block text-xs font-bold text-slate-700">
              Job Title *
            </label>
            <input
              id="job-title"
              name="title"
              required
              autoComplete="off"
              value={jobForm.title}
              onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Senior Marine Draft Surveyor…"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="job-dept" className="mb-1.5 block text-xs font-bold text-slate-700">
                Department *
              </label>
              <input
                id="job-dept"
                name="department"
                required
                value={jobForm.department}
                onChange={(e) => setJobForm((p) => ({ ...p, department: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="job-loc" className="mb-1.5 block text-xs font-bold text-slate-700">
                Location *
              </label>
              <input
                id="job-loc"
                name="location"
                required
                value={jobForm.location}
                onChange={(e) => setJobForm((p) => ({ ...p, location: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="job-type" className="mb-1.5 block text-xs font-bold text-slate-700">
                Employment Type
              </label>
              <select
                id="job-type"
                value={jobForm.employmentType}
                onChange={(e) =>
                  setJobForm((p) => ({ ...p, employmentType: e.target.value as EmploymentType }))
                }
                className={ADMIN_INPUT_CLASS}
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="PROJECT_BASED">Project Based</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
            </div>
            <div>
              <label htmlFor="job-status" className="mb-1.5 block text-xs font-bold text-slate-700">
                Initial Status
              </label>
              <select
                id="job-status"
                value={jobForm.status}
                onChange={(e) =>
                  setJobForm((p) => ({ ...p, status: e.target.value as JobStatus }))
                }
                className={ADMIN_INPUT_CLASS}
              >
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="DRAFT">DRAFT (Approval Queue)</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
            <div>
              <label htmlFor="job-exp" className="mb-1.5 block text-xs font-bold text-slate-700">
                Experience Level *
              </label>
              <input
                id="job-exp"
                required
                value={jobForm.experienceLevel}
                onChange={(e) => setJobForm((p) => ({ ...p, experienceLevel: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="job-salary" className="mb-1.5 block text-xs font-bold text-slate-700">
                Compensation Range
              </label>
              <input
                id="job-salary"
                value={jobForm.salaryRange}
                onChange={(e) => setJobForm((p) => ({ ...p, salaryRange: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="job-summary" className="mb-1.5 block text-xs font-bold text-slate-700">
              Role Summary *
            </label>
            <textarea
              id="job-summary"
              required
              rows={2}
              value={jobForm.summary}
              onChange={(e) => setJobForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Summarize core scope and port coverage…"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="job-resp" className="mb-1.5 block text-xs font-bold text-slate-700">
              Responsibilities (1 per line) *
            </label>
            <textarea
              id="job-resp"
              required
              rows={3}
              value={jobForm.responsibilitiesText}
              onChange={(e) =>
                setJobForm((p) => ({ ...p, responsibilitiesText: e.target.value }))
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="job-req" className="mb-1.5 block text-xs font-bold text-slate-700">
              Requirements (1 per line) *
            </label>
            <textarea
              id="job-req"
              required
              rows={3}
              value={jobForm.requirementsText}
              onChange={(e) => setJobForm((p) => ({ ...p, requirementsText: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="ndu-gradient-primary w-full rounded-full px-6 py-3 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] disabled:opacity-60"
          >
            {busy ? "Saving Vacancy…" : "Save Job Posting"}
          </button>
        </form>
      </AdminSlideOver>
    </div>
  );
}
