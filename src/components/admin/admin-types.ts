import type {
  AdminUserDTO,
  AiChatLogDTO,
  AiKnowledgeEntryDTO,
  ApplicationStatus,
  AuditLogDTO,
  CertificateStatus,
  InquiryStatus,
  JobApplicationDTO,
  JobPostingDTO,
  JobStatus,
  SiteSettingDTO,
  SurveyCertificateDTO,
  SurveyInquiryDTO,
} from "@/lib/types";

export type AdminTabKey =
  | "overview"
  | "approvals"
  | "inquiries"
  | "applicants"
  | "jobs"
  | "articles"
  | "certificates"
  | "ai"
  | "accounts"
  | "settings"
  | "audit";

export type AnalyticsRange = "7d" | "30d" | "all";

export interface AdminDashboardClientProps {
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

export interface ConfirmDialogState {
  title: string;
  description: string;
  confirmLabel: string;
  tone: "danger" | "primary";
  onConfirm: () => Promise<void> | void;
}

export const ADMIN_INPUT_CLASS =
  "w-full rounded-xl border border-slate-200/90 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition-colors focus:border-[#0D62B2] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]/25";

export const ADMIN_SELECT_CLASS =
  "rounded-xl border border-slate-200/90 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0B2C5F] transition-colors hover:border-[#0D62B2]/40 focus:border-[#0D62B2] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]/25";

const DATE_TIME_FMT = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const DATE_SHORT_FMT = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const NUM_FMT = new Intl.NumberFormat("id-ID");

export function formatAdminDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return DATE_TIME_FMT.format(date);
}

export function formatAdminDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return DATE_SHORT_FMT.format(date);
}

export function formatAdminNumber(value: number): string {
  return NUM_FMT.format(value);
}

export function isWithinRange(iso: string, range: AnalyticsRange): boolean {
  if (range === "all") return true;
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return true;
  const days = range === "7d" ? 7 : 30;
  return Date.now() - ts <= days * 24 * 60 * 60 * 1000;
}

export type BadgeTone = "emerald" | "amber" | "ocean" | "rose" | "slate";

export function getStatusTone(
  status: JobStatus | ApplicationStatus | InquiryStatus | CertificateStatus | string
): BadgeTone {
  switch (status) {
    case "PUBLISHED":
    case "OFFERED":
    case "COMPLETED":
    case "VALID":
    case "ACTIVE":
    case "RESOLVED":
      return "emerald";
    case "DRAFT":
    case "NEW":
    case "REVIEWING":
    case "EXPIRED":
    case "UNANSWERED":
      return "amber";
    case "CONTACTED":
    case "QUOTED":
    case "INTERVIEW":
    case "ANSWERED":
      return "ocean";
    case "REJECTED":
    case "REVOKED":
      return "rose";
    default:
      return "slate";
  }
}

export function buildWhatsAppDispatchUrl(
  inquiry: SurveyInquiryDTO,
  companyName: string
): string {
  const digits = inquiry.phone.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const lines = [
    `Halo ${inquiry.contactName} (${inquiry.companyName}),`,
    `Terima kasih telah menghubungi Operations Desk ${companyName}.`,
    `Kami telah menerima permintaan untuk *${inquiry.serviceType}* di *${inquiry.portLocation}*${
      inquiry.vesselName ? ` (${inquiry.vesselName})` : ""
    }${inquiry.estimatedDate ? ` dengan ETA ${inquiry.estimatedDate}` : ""}.`,
    `Mohon konfirmasi jadwal detail agar kami segera menugaskan surveyor tersertifikasi kami.`,
  ];
  return `https://wa.me/${normalized}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/**
 * RFC-4180 CSV exporter with spreadsheet formula-injection sanitization
 * (prefixes cells starting with =, +, -, @, tab, or CR with a single quote).
 */
export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): void {
  const sanitizeCell = (raw: string | number | boolean | null | undefined): string => {
    const str = raw === null || raw === undefined ? "" : String(raw);
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    const escaped = safe.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const lines = [
    headers.map(sanitizeCell).join(","),
    ...rows.map((row) => row.map(sanitizeCell).join(",")),
  ];

  // UTF-8 BOM ensures Indonesian characters open cleanly in Microsoft Excel
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
