"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  BadgeCheck,
  BookOpen,
  Check,
  Copy,
  FileDown,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  AiChatLogDTO,
  AiKnowledgeEntryDTO,
  CertificateStatus,
  SurveyCertificateDTO,
} from "@/lib/types";
import type { ConfirmDialogState } from "@/components/admin/admin-types";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  exportRowsToCsv,
  formatAdminDateTime,
} from "@/components/admin/admin-types";
import {
  AdminEmptyState,
  AdminSlideOver,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";

/* =========================================================
   1. CERTIFICATES REGISTRY TAB
   ========================================================= */
export function CertificatesTab({
  certificates,
  busy,
  onCreateCertificate,
  onUpdateStatus,
  onDeleteCertificate,
  onRequestConfirm,
  onCopySuccess,
}: {
  certificates: SurveyCertificateDTO[];
  busy: boolean;
  onCreateCertificate: (payload: {
    certificateNo: string;
    serviceType: string;
    vesselOrBatch: string;
    commodity: string;
    portLocation: string;
    issuedDate: string;
    status: CertificateStatus;
  }) => Promise<boolean>;
  onUpdateStatus: (id: string, status: CertificateStatus) => Promise<void>;
  onDeleteCertificate: (id: string) => Promise<void>;
  onRequestConfirm: (dialog: ConfirmDialogState) => void;
  onCopySuccess: (msg: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [showDrawer, setShowDrawer] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [certForm, setCertForm] = useState({
    certificateNo: "",
    serviceType: "Marine Draft Survey",
    vesselOrBatch: "",
    commodity: "",
    portLocation: "",
    issuedDate: new Date().toISOString().slice(0, 10),
    status: "VALID" as CertificateStatus,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter((c) => {
      const matchStatus = statusFilter === "ALL" || c.status === statusFilter;
      const matchQ =
        !q ||
        c.certificateNo.toLowerCase().includes(q) ||
        c.vesselOrBatch.toLowerCase().includes(q) ||
        c.serviceType.toLowerCase().includes(q) ||
        c.portLocation.toLowerCase().includes(q) ||
        c.commodity.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [certificates, search, statusFilter]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await onCreateCertificate(certForm);
    if (ok) {
      setCertForm({
        certificateNo: "",
        serviceType: "Marine Draft Survey",
        vesselOrBatch: "",
        commodity: "",
        portLocation: "",
        issuedDate: new Date().toISOString().slice(0, 10),
        status: "VALID",
      });
      setShowDrawer(false);
    }
  }

  function handleCopyVerifyUrl(cert: SurveyCertificateDTO) {
    const url = `${window.location.origin}/api/certificates/verify?number=${encodeURIComponent(
      cert.certificateNo
    )}`;
    void navigator.clipboard?.writeText(url);
    setCopiedId(cert.id);
    onCopySuccess(`Verification link copied for ${cert.certificateNo}.`);
    window.setTimeout(() => setCopiedId(null), 2000);
  }

  function handleExportCsv() {
    exportRowsToCsv(
      `ndu-certificates-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Certificate No", "Status", "Survey Type", "Vessel / Batch", "Commodity", "Port", "Issued"],
      filtered.map((c) => [
        c.certificateNo,
        c.status,
        c.serviceType,
        c.vesselOrBatch,
        c.commodity,
        c.portLocation,
        c.issuedDate,
      ])
    );
  }

  return (
    <div className="space-y-5">
      <div className="card-executive rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2C5F]">
              Official Survey Certificates Registry
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Issue, verify, or revoke certificates queried by overseas buyers, L/C banks, and Neo Assistance AI.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
            >
              <FileDown aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setShowDrawer(true)}
              className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              Register Certificate
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search certificates"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search NDU-2026…, vessel, commodity, port…"
              spellCheck={false}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0B1F3A] placeholder-slate-400 transition-colors focus:border-[#0D62B2] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]/25"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "VALID", "REVOKED", "EXPIRED"] as const).map((st) => (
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
          icon={BadgeCheck}
          title="No matching certificates"
          description="Register a new survey certificate or clear your current search filter."
          actionLabel="Register Certificate"
          onAction={() => setShowDrawer(true)}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((cert) => (
            <article
              key={cert.id}
              className="card-executive flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <StatusBadge status={cert.status} />
                  <span translate="no" className="tabular-nums font-extrabold text-[#0D62B2]">
                    {cert.certificateNo}
                  </span>
                  <span className="tabular-nums text-slate-500">· Issued {cert.issuedDate}</span>
                </div>
                <h3 className="mt-1.5 truncate text-base font-extrabold text-[#0B2C5F]">
                  {cert.serviceType} — {cert.vesselOrBatch}
                </h3>
                <p className="text-xs text-slate-600">
                  {cert.commodity} · {cert.portLocation}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyVerifyUrl(cert)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B2C5F] transition-colors hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                >
                  {copiedId === cert.id ? (
                    <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                  )}
                  {copiedId === cert.id ? "Copied" : "Copy Verify URL"}
                </button>
                <select
                  aria-label={`Status for certificate ${cert.certificateNo}`}
                  value={cert.status}
                  onChange={(e) =>
                    void onUpdateStatus(cert.id, e.target.value as CertificateStatus)
                  }
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="VALID">VALID</option>
                  <option value="REVOKED">REVOKED</option>
                  <option value="EXPIRED">EXPIRED</option>
                </select>
                <button
                  type="button"
                  aria-label={`Delete certificate ${cert.certificateNo}`}
                  onClick={() =>
                    onRequestConfirm({
                      title: `Delete certificate ${cert.certificateNo}?`,
                      description:
                        "Removing this certificate permanently erases it from public verification and Neo Assistance AI lookups. Consider setting status to REVOKED instead if you want an audit trail.",
                      confirmLabel: "Delete Certificate",
                      tone: "danger",
                      onConfirm: () => onDeleteCertificate(cert.id),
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

      <AdminSlideOver
        open={showDrawer}
        title="Register Official Survey Certificate"
        subtitle="Immediately verifiable via Neo Assistance AI and /api/certificates/verify."
        onClose={() => setShowDrawer(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cert-no" className="mb-1.5 block text-xs font-bold text-slate-700">
                Certificate No. *
              </label>
              <input
                id="cert-no"
                required
                spellCheck={false}
                autoComplete="off"
                value={certForm.certificateNo}
                onChange={(e) =>
                  setCertForm((p) => ({ ...p, certificateNo: e.target.value.toUpperCase() }))
                }
                placeholder="NDU-2026-DS-0901…"
                className={`${ADMIN_INPUT_CLASS} uppercase`}
              />
            </div>
            <div>
              <label htmlFor="cert-type" className="mb-1.5 block text-xs font-bold text-slate-700">
                Survey Type *
              </label>
              <input
                id="cert-type"
                required
                value={certForm.serviceType}
                onChange={(e) => setCertForm((p) => ({ ...p, serviceType: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="cert-vessel" className="mb-1.5 block text-xs font-bold text-slate-700">
                Vessel / Batch *
              </label>
              <input
                id="cert-vessel"
                required
                value={certForm.vesselOrBatch}
                onChange={(e) => setCertForm((p) => ({ ...p, vesselOrBatch: e.target.value }))}
                placeholder="MV Samudera Jaya…"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="cert-comm" className="mb-1.5 block text-xs font-bold text-slate-700">
                Commodity *
              </label>
              <input
                id="cert-comm"
                required
                value={certForm.commodity}
                onChange={(e) => setCertForm((p) => ({ ...p, commodity: e.target.value }))}
                placeholder="Thermal Coal (50,000 MT)…"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="cert-port" className="mb-1.5 block text-xs font-bold text-slate-700">
                Port Location *
              </label>
              <input
                id="cert-port"
                required
                value={certForm.portLocation}
                onChange={(e) => setCertForm((p) => ({ ...p, portLocation: e.target.value }))}
                placeholder="Tanjung Priok, Jakarta…"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="cert-date" className="mb-1.5 block text-xs font-bold text-slate-700">
                Issued Date *
              </label>
              <input
                id="cert-date"
                required
                type="date"
                value={certForm.issuedDate}
                onChange={(e) => setCertForm((p) => ({ ...p, issuedDate: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="cert-status" className="mb-1.5 block text-xs font-bold text-slate-700">
              Status
            </label>
            <select
              id="cert-status"
              value={certForm.status}
              onChange={(e) =>
                setCertForm((p) => ({ ...p, status: e.target.value as CertificateStatus }))
              }
              className={ADMIN_INPUT_CLASS}
            >
              <option value="VALID">VALID</option>
              <option value="REVOKED">REVOKED</option>
              <option value="EXPIRED">EXPIRED</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="ndu-gradient-primary w-full rounded-full px-6 py-3 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] disabled:opacity-60"
          >
            {busy ? "Registering…" : "Save Certificate"}
          </button>
        </form>
      </AdminSlideOver>
    </div>
  );
}

/* =========================================================
   2. NDU AI TRAINING & CHAT LOGS TAB
   ========================================================= */
export function AiTrainingTab({
  aiKnowledge,
  aiChatLogs,
  busy,
  showKbDrawer,
  setShowKbDrawer,
  promotingLogId,
  kbForm,
  setKbForm,
  onCreateKnowledge,
  onToggleKnowledgeActive,
  onDeleteKnowledge,
  onPromoteLog,
  onResolveLog,
  onRefresh,
  onRequestConfirm,
}: {
  aiKnowledge: AiKnowledgeEntryDTO[];
  aiChatLogs: AiChatLogDTO[];
  busy: boolean;
  showKbDrawer: boolean;
  setShowKbDrawer: (open: boolean) => void;
  promotingLogId: string | null;
  kbForm: {
    title: string;
    category: string;
    keywordsText: string;
    answerId: string;
    answerEn: string;
    isActive: boolean;
  };
  setKbForm: React.Dispatch<
    React.SetStateAction<{
      title: string;
      category: string;
      keywordsText: string;
      answerId: string;
      answerEn: string;
      isActive: boolean;
    }>
  >;
  onCreateKnowledge: (e: React.FormEvent) => Promise<void>;
  onToggleKnowledgeActive: (entry: AiKnowledgeEntryDTO) => Promise<void>;
  onDeleteKnowledge: (id: string) => Promise<void>;
  onPromoteLog: (log: AiChatLogDTO) => void;
  onResolveLog: (id: string, resolved: boolean) => Promise<void>;
  onRefresh: () => Promise<void>;
  onRequestConfirm: (dialog: ConfirmDialogState) => void;
}) {
  const [logFilter, setLogFilter] = useState<"unanswered" | "all">("unanswered");

  const unansweredCount = useMemo(
    () => aiChatLogs.filter((l) => l.wasUnanswered && !l.resolved).length,
    [aiChatLogs]
  );

  const visibleLogs = useMemo(
    () =>
      logFilter === "unanswered"
        ? aiChatLogs.filter((l) => l.wasUnanswered && !l.resolved)
        : aiChatLogs,
    [aiChatLogs, logFilter]
  );

  return (
    <div className="space-y-6">
      <div className="card-executive rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2C5F]">
              Neo Assistance AI Self-Maintenance &amp; Knowledge Base
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Monitor visitor chat logs and train bilingual official answers without touching code.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void onRefresh()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
            >
              <Activity aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setShowKbDrawer(true)}
              className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0]"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              Add AI Knowledge
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Queries
            </p>
            <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
              {aiChatLogs.length}
            </p>
          </div>
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Unanswered Gaps
            </p>
            <p className="tabular-nums mt-1 text-2xl font-extrabold text-amber-900">
              {unansweredCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#BFD8F6]/70 bg-[#EEF5FC]/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D62B2]">
              Active Knowledge Docs
            </p>
            <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
              {aiKnowledge.filter((k) => k.isActive).length}
            </p>
          </div>
        </div>
      </div>

      {/* Visitor Chat Logs */}
      <section className="card-executive space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#0B2C5F]">Visitor Chat History</h3>
            <p className="text-xs text-slate-600">
              Promote unanswered questions directly into the official Knowledge Base.
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setLogFilter("unanswered")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                logFilter === "unanswered"
                  ? "bg-amber-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              Unanswered ({unansweredCount})
            </button>
            <button
              type="button"
              onClick={() => setLogFilter("all")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                logFilter === "all"
                  ? "bg-[#0B2C5F] text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              All Logs ({aiChatLogs.length})
            </button>
          </div>
        </div>

        {visibleLogs.length === 0 ? (
          <p className="rounded-xl bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
            {logFilter === "unanswered"
              ? "No unanswered visitor questions awaiting review."
              : "No chat logs recorded yet."}
          </p>
        ) : (
          <div className="space-y-2.5">
            {visibleLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={
                        log.wasUnanswered
                          ? log.resolved
                            ? "RESOLVED"
                            : "UNANSWERED"
                          : "ANSWERED"
                      }
                      label={
                        log.wasUnanswered
                          ? log.resolved
                            ? "RESOLVED"
                            : "UNANSWERED"
                          : log.matchedTopic || "ANSWERED"
                      }
                    />
                    <span className="tabular-nums text-[11px] text-slate-500">
                      {formatAdminDateTime(log.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#0B2C5F]">&ldquo;{log.question}&rdquo;</p>
                </div>

                {log.wasUnanswered && !log.resolved && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPromoteLog(log)}
                      className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                      Train AI
                    </button>
                    <button
                      type="button"
                      onClick={() => void onResolveLog(log.id, true)}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Knowledge Base Docs */}
      <section className="space-y-3">
        <h3 className="text-base font-extrabold text-[#0B2C5F]">
          Knowledge Base Documents ({aiKnowledge.length})
        </h3>
        {aiKnowledge.map((entry) => (
          <article key={entry.id} className="card-executive rounded-2xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <StatusBadge status={entry.isActive ? "ACTIVE" : "PAUSED"} />
                  <span className="font-bold text-[#0D62B2]">{entry.category}</span>
                  <span className="tabular-nums text-slate-500">· {entry.hitCount} hits</span>
                </div>
                <h4 className="mt-1.5 text-base font-extrabold text-[#0B2C5F]">{entry.title}</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {entry.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full bg-[#F4F7FB] px-2.5 py-0.5 text-[11px] font-semibold text-slate-600"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => void onToggleKnowledgeActive(entry)}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                >
                  {entry.isActive ? "Pause" : "Activate"}
                </button>
                <button
                  type="button"
                  aria-label={`Delete knowledge entry ${entry.title}`}
                  onClick={() =>
                    onRequestConfirm({
                      title: `Delete “${entry.title}”?`,
                      description:
                        "This document will be permanently removed from Neo Assistance AI responses.",
                      confirmLabel: "Delete Document",
                      tone: "danger",
                      onConfirm: () => onDeleteKnowledge(entry.id),
                    })
                  }
                  className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Slide-Over Add Knowledge Document Form */}
      <AdminSlideOver
        open={showKbDrawer}
        title={promotingLogId ? "Train AI from Visitor Question" : "Add Knowledge Base Document"}
        subtitle="Provide bilingual answers so Neo Assistance AI responds accurately in both EN and ID."
        onClose={() => setShowKbDrawer(false)}
      >
        <form onSubmit={onCreateKnowledge} className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl border border-[#BFD8F6] bg-[#EEF5FC] px-3.5 py-2.5 text-xs font-semibold text-[#0B2C5F]">
            <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0D62B2]" />
            <span>Changes activate immediately in the public Neo Assistance AI widget.</span>
          </div>

          <div>
            <label htmlFor="kb-title" className="mb-1.5 block text-xs font-bold text-slate-700">
              Topic Title *
            </label>
            <input
              id="kb-title"
              required
              value={kbForm.title}
              onChange={(e) => setKbForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Fumigation & ISO Documentation…"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="kb-cat" className="mb-1.5 block text-xs font-bold text-slate-700">
              Category *
            </label>
            <input
              id="kb-cat"
              required
              value={kbForm.category}
              onChange={(e) => setKbForm((p) => ({ ...p, category: e.target.value }))}
              placeholder="Services / Compliance / Ports…"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="kb-keywords" className="mb-1.5 block text-xs font-bold text-slate-700">
              Trigger Keywords (comma-separated) *
            </label>
            <input
              id="kb-keywords"
              required
              value={kbForm.keywordsText}
              onChange={(e) => setKbForm((p) => ({ ...p, keywordsText: e.target.value }))}
              placeholder="bill of lading, b/l, dokumen, packing list…"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="kb-ans-id" className="mb-1.5 block text-xs font-bold text-slate-700">
              Official Answer (Bahasa Indonesia) *
            </label>
            <textarea
              id="kb-ans-id"
              required
              rows={4}
              value={kbForm.answerId}
              onChange={(e) => setKbForm((p) => ({ ...p, answerId: e.target.value }))}
              placeholder="Tulis jawaban resmi PT. Neo Dinamika Usaha…"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="kb-ans-en" className="mb-1.5 block text-xs font-bold text-slate-700">
              Official Answer (English) *
            </label>
            <textarea
              id="kb-ans-en"
              required
              rows={4}
              value={kbForm.answerEn}
              onChange={(e) => setKbForm((p) => ({ ...p, answerEn: e.target.value }))}
              placeholder="Write the official English answer…"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="ndu-gradient-primary w-full rounded-full px-6 py-3 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] disabled:opacity-60"
          >
            {busy ? "Saving Knowledge…" : "Save & Activate in Neo Assistance AI"}
          </button>
        </form>
      </AdminSlideOver>
    </div>
  );
}
