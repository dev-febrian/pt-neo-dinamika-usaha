"use client";

import { useEffect, useState } from "react";
import type { AdminRole, AdminUserDTO } from "@/lib/types";

export interface AdminAccountRecord {
  id: string;
  employeeId: string; // No. ID PT / Karyawan (e.g. NDU-HQ-001)
  fullName: string;
  email: string;
  phone: string; // No. HP / WhatsApp
  jobTitle: string;
  department: string;
  officeSite: string;
  role: AdminRole;
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
  lastLoginAt: string | null;
}

export interface RoleAccessSpec {
  role: AdminRole;
  label: string;
  tierLabel: string;
  description: string;
  permissions: string[];
  tone: "ocean" | "emerald" | "amber";
}

export const ROLE_ACCESS_MATRIX: RoleAccessSpec[] = [
  {
    role: "SUPER_ADMIN",
    label: "Super Admin",
    tierLabel: "Top Access Level",
    description:
      "Full executive authority across operations, HRD, certificates, Neo Assistance AI, site settings, security audit trail, and team account management.",
    permissions: [
      "All Dashboard Modules & Analytics",
      "Create, Edit & Suspend HRD / Staff Accounts",
      "Site Settings & Homepage Services CMS",
      "Security Audit Trail & System Governance",
    ],
    tone: "ocean",
  },
  {
    role: "HR_MANAGER",
    label: "HRD Manager",
    tierLabel: "HR & Recruitment",
    description:
      "Dedicated human resources workspace for managing recruitment vacancies, reviewing candidate applications, downloading CVs, and updating HR notes.",
    permissions: [
      "Approval Center (HR & Recruitment Queue)",
      "Job Applicants, CV Download & HR Notes",
      "Job Postings (/careers)",
      "Personal Account Profile Settings",
    ],
    tone: "emerald",
  },
  {
    role: "CONTENT_EDITOR",
    label: "Content Editor",
    tierLabel: "Corporate Editorial",
    description:
      "Focused editorial access for publishing corporate articles, managing featured insights, and maintaining Neo Assistance AI knowledge entries.",
    permissions: [
      "Articles CMS (Homepage & /articles)",
      "Neo Assistance AI Knowledge Base",
      "Personal Account Profile Settings",
    ],
    tone: "amber",
  },
];

export const OFFICE_SITE_OPTIONS = [
  "Jakarta Head Office (Tanjung Priok)",
  "Gresik Operation Site (East Java)",
  "Cigading / Merak Port Desk",
  "Balikpapan / Samarinda Port Desk",
  "Remote / Field Mobile",
] as const;

const STORAGE_KEY = "ndu_admin_team_accounts_v1";
const SYNC_EVENT = "ndu-admin-accounts-updated";

export function getDefaultAdminAccounts(currentUser: AdminUserDTO): AdminAccountRecord[] {
  const nowIso = new Date().toISOString();
  const base: AdminAccountRecord[] = [
    {
      id: currentUser.id,
      employeeId: "NDU-HQ-001",
      fullName: currentUser.name,
      email: currentUser.email,
      phone: "+62 811-1897-799",
      jobTitle: "Executive Administrator",
      department: "Executive Management",
      officeSite: "Jakarta Head Office (Tanjung Priok)",
      role: currentUser.role,
      status: currentUser.isActive ? "ACTIVE" : "SUSPENDED",
      createdAt: "2026-01-05T08:00:00.000Z",
      lastLoginAt: currentUser.lastLoginAt ?? nowIso,
    },
    {
      id: "acc_hrd_01",
      employeeId: "NDU-HRD-002",
      fullName: "Dewi Kartika Sari",
      email: "hrd@neodinamikausaha.com",
      phone: "+62 812-8840-2190",
      jobTitle: "HRD & Recruitment Manager",
      department: "Human Resources (HRD)",
      officeSite: "Jakarta Head Office (Tanjung Priok)",
      role: "HR_MANAGER",
      status: "ACTIVE",
      createdAt: "2026-01-14T09:15:00.000Z",
      lastLoginAt: "2026-12-03T07:40:00.000Z",
    },
    {
      id: "acc_hrd_02",
      employeeId: "NDU-HRD-003",
      fullName: "Bagus Pratama Putra",
      email: "recruitment.gresik@neodinamikausaha.com",
      phone: "+62 813-9963-5721",
      jobTitle: "Site HR & Marine Crewing Officer",
      department: "Human Resources (HRD)",
      officeSite: "Gresik Operation Site (East Java)",
      role: "HR_MANAGER",
      status: "ACTIVE",
      createdAt: "2026-02-02T10:30:00.000Z",
      lastLoginAt: "2026-12-01T14:10:00.000Z",
    },
    {
      id: "acc_editor_01",
      employeeId: "NDU-COM-004",
      fullName: "Nadia Kusuma",
      email: "editorial@neodinamikausaha.com",
      phone: "+62 817-4421-0892",
      jobTitle: "Corporate Communications Officer",
      department: "Corporate Communications",
      officeSite: "Jakarta Head Office (Tanjung Priok)",
      role: "CONTENT_EDITOR",
      status: "ACTIVE",
      createdAt: "2026-03-11T08:45:00.000Z",
      lastLoginAt: "2026-11-28T11:20:00.000Z",
    },
  ];

  return base;
}

export function loadAdminAccounts(currentUser: AdminUserDTO): AdminAccountRecord[] {
  if (typeof window === "undefined") return getDefaultAdminAccounts(currentUser);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultAdminAccounts(currentUser);
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return getDefaultAdminAccounts(currentUser);
    }
    const clean = parsed.filter(
      (item): item is AdminAccountRecord =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as AdminAccountRecord).id === "string" &&
        typeof (item as AdminAccountRecord).email === "string" &&
        typeof (item as AdminAccountRecord).fullName === "string"
    );
    if (clean.length === 0) return getDefaultAdminAccounts(currentUser);
    const hasCurrent = clean.some(
      (acc) =>
        acc.id === currentUser.id ||
        acc.email.toLowerCase() === currentUser.email.toLowerCase()
    );
    if (!hasCurrent) {
      return [getDefaultAdminAccounts(currentUser)[0], ...clean];
    }
    return clean;
  } catch {
    return getDefaultAdminAccounts(currentUser);
  }
}

export function saveAdminAccounts(accounts: AdminAccountRecord[]): AdminAccountRecord[] {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
      window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }
  return accounts;
}

export function resetAdminAccounts(currentUser: AdminUserDTO): AdminAccountRecord[] {
  const defaults = getDefaultAdminAccounts(currentUser);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
  return defaults;
}

export function useAdminAccounts(currentUser: AdminUserDTO): AdminAccountRecord[] {
  const [accounts, setAccounts] = useState<AdminAccountRecord[]>(() =>
    getDefaultAdminAccounts(currentUser)
  );

  useEffect(() => {
    const sync = () => setAccounts(loadAdminAccounts(currentUser));
    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [currentUser]);

  return accounts;
}

export function getRoleLabel(role: AdminRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "Super Admin";
    case "HR_MANAGER":
      return "HRD Manager";
    case "CONTENT_EDITOR":
      return "Content Editor";
    default:
      return role;
  }
}
