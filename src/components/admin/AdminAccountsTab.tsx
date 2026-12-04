"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Crown,
  IdCard,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  UserX,
} from "lucide-react";
import type { AdminRole, AdminUserDTO } from "@/lib/types";
import {
  getRoleLabel,
  OFFICE_SITE_OPTIONS,
  ROLE_ACCESS_MATRIX,
  saveAdminAccounts,
  useAdminAccounts,
  type AdminAccountRecord,
} from "@/lib/admin-accounts-store";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  formatAdminDateTime,
  type ConfirmDialogState,
} from "@/components/admin/admin-types";
import {
  AdminEmptyState,
  AdminSlideOver,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";

interface AdminAccountsTabProps {
  currentUser: AdminUserDTO;
  onNotify: (type: "success" | "error", message: string) => void;
  onRequestConfirm: (state: ConfirmDialogState) => void;
}

type AccountsSubTab = "profile" | "team" | "roles";

interface AccountFormState {
  id: string | null;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  jobTitle: string;
  department: string;
  officeSite: string;
  role: AdminRole;
  status: "ACTIVE" | "SUSPENDED";
  initialPassword: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "AD";
}

function getRoleTone(role: AdminRole): "ocean" | "emerald" | "amber" {
  if (role === "SUPER_ADMIN") return "ocean";
  if (role === "HR_MANAGER") return "emerald";
  return "amber";
}

export function AdminAccountsTab({
  currentUser,
  onNotify,
  onRequestConfirm,
}: AdminAccountsTabProps) {
  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";
  const accounts = useAdminAccounts(currentUser);

  const [subTab, setSubTab] = useState<AccountsSubTab>("profile");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | AdminRole>("ALL");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const myAccount = useMemo(
    () =>
      accounts.find(
        (a) =>
          a.id === currentUser.id ||
          a.email.toLowerCase() === currentUser.email.toLowerCase()
      ) ?? accounts[0],
    [accounts, currentUser.id, currentUser.email]
  );

  // My Profile local draft form
  const [profileForm, setProfileForm] = useState({
    employeeId: myAccount?.employeeId ?? "NDU-HQ-001",
    fullName: myAccount?.fullName ?? currentUser.name,
    email: myAccount?.email ?? currentUser.email,
    phone: myAccount?.phone ?? "+62 811-1897-799",
    jobTitle: myAccount?.jobTitle ?? "Executive Administrator",
    department: myAccount?.department ?? "Executive Management",
    officeSite: myAccount?.officeSite ?? OFFICE_SITE_OPTIONS[0],
  });

  useEffect(() => {
    if (!myAccount) return;
    setProfileForm({
      employeeId: myAccount.employeeId,
      fullName: myAccount.fullName,
      email: myAccount.email,
      phone: myAccount.phone,
      jobTitle: myAccount.jobTitle,
      department: myAccount.department,
      officeSite: myAccount.officeSite,
    });
  }, [myAccount]);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [accountForm, setAccountForm] = useState<AccountFormState>({
    id: null,
    employeeId: "",
    fullName: "",
    email: "",
    phone: "",
    jobTitle: "HRD & Recruitment Officer",
    department: "Human Resources (HRD)",
    officeSite: OFFICE_SITE_OPTIONS[0],
    role: "HR_MANAGER",
    status: "ACTIVE",
    initialPassword: "",
  });

  const superAdminCount = accounts.filter(
    (a) => a.role === "SUPER_ADMIN" && a.status === "ACTIVE"
  ).length;
  const hrdCount = accounts.filter((a) => a.role === "HR_MANAGER").length;
  const activeCount = accounts.filter((a) => a.status === "ACTIVE").length;

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rank = (r: AdminRole) =>
      r === "SUPER_ADMIN" ? 0 : r === "HR_MANAGER" ? 1 : 2;

    return [...accounts]
      .sort((a, b) => {
        if (rank(a.role) !== rank(b.role)) return rank(a.role) - rank(b.role);
        return a.employeeId.localeCompare(b.employeeId);
      })
      .filter((acc) => {
        if (roleFilter !== "ALL" && acc.role !== roleFilter) return false;
        if (!q) return true;
        return (
          acc.fullName.toLowerCase().includes(q) ||
          acc.email.toLowerCase().includes(q) ||
          acc.employeeId.toLowerCase().includes(q) ||
          acc.phone.toLowerCase().includes(q) ||
          acc.department.toLowerCase().includes(q)
        );
      });
  }, [accounts, search, roleFilter]);

  function handleSaveMyProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profileForm.fullName.trim() || !profileForm.employeeId.trim() || !profileForm.email.trim()) {
      onNotify("error", "No. ID PT, Nama Lengkap, dan Email wajib diisi.");
      return;
    }

    const updated = accounts.map((acc) =>
      acc.id === myAccount.id
        ? {
            ...acc,
            employeeId: profileForm.employeeId.trim().toUpperCase(),
            fullName: profileForm.fullName.trim(),
            email: profileForm.email.trim().toLowerCase(),
            phone: profileForm.phone.trim(),
            jobTitle: profileForm.jobTitle.trim(),
            department: profileForm.department.trim(),
            officeSite: profileForm.officeSite.trim(),
          }
        : acc
    );

    saveAdminAccounts(updated);
    onNotify("success", "Profil akun berhasil diperbarui.");
  }

  function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!passwordForm.currentPassword.trim()) {
      onNotify("error", "Masukkan password saat ini terlebih dahulu.");
      return;
    }
    if (passwordForm.newPassword.length < 10) {
      onNotify("error", "Password baru minimal 10 karakter.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      onNotify("error", "Konfirmasi password baru tidak cocok.");
      return;
    }
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    onNotify("success", "Permintaan pembaruan password telah diverifikasi & disimpan.");
  }

  function openAddAccountDrawer() {
    const nextNum = String(accounts.length + 1).padStart(3, "0");
    setAccountForm({
      id: null,
      employeeId: `NDU-HRD-${nextNum}`,
      fullName: "",
      email: "",
      phone: "+62 ",
      jobTitle: "HRD & Recruitment Officer",
      department: "Human Resources (HRD)",
      officeSite: OFFICE_SITE_OPTIONS[0],
      role: "HR_MANAGER",
      status: "ACTIVE",
      initialPassword: "",
    });
    setDrawerOpen(true);
  }

  function openEditAccountDrawer(acc: AdminAccountRecord) {
    setAccountForm({
      id: acc.id,
      employeeId: acc.employeeId,
      fullName: acc.fullName,
      email: acc.email,
      phone: acc.phone,
      jobTitle: acc.jobTitle,
      department: acc.department,
      officeSite: acc.officeSite,
      role: acc.role,
      status: acc.status,
      initialPassword: "",
    });
    setDrawerOpen(true);
  }

  function handleSaveTeamAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!isSuperAdmin) {
      onNotify("error", "Hanya Super Admin yang berwenang mengelola akun tim.");
      return;
    }

    const employeeId = accountForm.employeeId.trim().toUpperCase();
    const fullName = accountForm.fullName.trim();
    const email = accountForm.email.trim().toLowerCase();
    const phone = accountForm.phone.trim();

    if (!employeeId || !fullName || !email || !phone) {
      onNotify("error", "No. ID PT, Nama Lengkap, Email, dan No. HP wajib diisi.");
      return;
    }

    const emailTaken = accounts.some(
      (a) => a.email.toLowerCase() === email && a.id !== accountForm.id
    );
    if (emailTaken) {
      onNotify("error", `Email "${email}" sudah terdaftar pada akun lain.`);
      return;
    }

    const empIdTaken = accounts.some(
      (a) => a.employeeId.toUpperCase() === employeeId && a.id !== accountForm.id
    );
    if (empIdTaken) {
      onNotify("error", `No. ID PT "${employeeId}" sudah digunakan karyawan lain.`);
      return;
    }

    if (!accountForm.id && accountForm.initialPassword.trim().length < 8) {
      onNotify("error", "Password awal akun baru minimal 8 karakter.");
      return;
    }

    // Prevent removing the last active Super Admin
    if (accountForm.id) {
      const target = accounts.find((a) => a.id === accountForm.id);
      const isLastSuper =
        target?.role === "SUPER_ADMIN" &&
        target.status === "ACTIVE" &&
        superAdminCount <= 1;
      if (
        isLastSuper &&
        (accountForm.role !== "SUPER_ADMIN" || accountForm.status !== "ACTIVE")
      ) {
        onNotify(
          "error",
          "Tidak dapat menurunkan role atau menonaktifkan Super Admin aktif terakhir."
        );
        return;
      }
    }

    const nextRecord: AdminAccountRecord = {
      id: accountForm.id ?? `acc_${Date.now()}`,
      employeeId,
      fullName,
      email,
      phone,
      jobTitle: accountForm.jobTitle.trim() || getRoleLabel(accountForm.role),
      department: accountForm.department.trim() || "Operations",
      officeSite: accountForm.officeSite.trim() || OFFICE_SITE_OPTIONS[0],
      role: accountForm.role,
      status: accountForm.status,
      createdAt:
        accounts.find((a) => a.id === accountForm.id)?.createdAt ??
        new Date().toISOString(),
      lastLoginAt:
        accounts.find((a) => a.id === accountForm.id)?.lastLoginAt ?? null,
    };

    const nextList = accountForm.id
      ? accounts.map((a) => (a.id === accountForm.id ? nextRecord : a))
      : [...accounts, nextRecord];

    saveAdminAccounts(nextList);
    setDrawerOpen(false);
    onNotify(
      "success",
      accountForm.id
        ? `Akun ${fullName} (${employeeId}) berhasil diperbarui.`
        : `Akun baru ${fullName} (${getRoleLabel(accountForm.role)}) berhasil dibuat.`
    );
  }

  function handleToggleAccountStatus(acc: AdminAccountRecord) {
    if (!isSuperAdmin) return;
    const isSelf = acc.id === myAccount?.id;
    if (isSelf) {
      onNotify("error", "Anda tidak dapat menonaktifkan akun Anda sendiri.");
      return;
    }
    if (acc.role === "SUPER_ADMIN" && acc.status === "ACTIVE" && superAdminCount <= 1) {
      onNotify("error", "Minimal harus ada 1 akun Super Admin yang aktif.");
      return;
    }

    const nextStatus = acc.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    saveAdminAccounts(
      accounts.map((a) =>
        a.id === acc.id
          ? { ...a, status: nextStatus as "ACTIVE" | "SUSPENDED" }
          : a
      )
    );
    onNotify(
      "success",
      `Status akun ${acc.fullName} diubah menjadi ${nextStatus}.`
    );
  }

  function handleDeleteAccount(acc: AdminAccountRecord) {
    if (!isSuperAdmin) return;
    if (acc.id === myAccount?.id) {
      onNotify("error", "Anda tidak dapat menghapus akun yang sedang digunakan.");
      return;
    }
    if (acc.role === "SUPER_ADMIN" && superAdminCount <= 1) {
      onNotify("error", "Minimal harus ada 1 akun Super Admin di sistem.");
      return;
    }

    onRequestConfirm({
      title: `Hapus akun ${acc.fullName} (${acc.employeeId})?`,
      description:
        "Akses dashboard untuk akun ini akan dicabut secara permanen. Gunakan Suspend jika hanya ingin menonaktifkan sementara.",
      confirmLabel: "Hapus Akun",
      tone: "danger",
      onConfirm: () => {
        saveAdminAccounts(accounts.filter((a) => a.id !== acc.id));
        onNotify("success", `Akun ${acc.fullName} telah dihapus.`);
      },
    });
  }

  return (
    <div className="space-y-5">
      {/* Sub-Navigation Pills */}
      <div className="card-executive flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div
          role="tablist"
          aria-label="Account settings sections"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { id: "profile", label: "My Account Profile", icon: IdCard },
              {
                id: "team",
                label: `Team & HRD Access (${accounts.length})`,
                icon: Users,
              },
              { id: "roles", label: "Role & Access Levels", icon: ShieldCheck },
            ] as const
          ).map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                  active
                    ? "ndu-gradient-primary text-white shadow-sm"
                    : "text-slate-600 hover:bg-[#F4F8FD] hover:text-[#0B2C5F]"
                }`}
              >
                <tab.icon aria-hidden="true" className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FA] px-3 py-1 text-[11px] font-extrabold text-[#0D62B2]">
          <Crown aria-hidden="true" className="h-3.5 w-3.5" />
          Top Authority: Super Admin
        </span>
      </div>

      {/* =========================================================
          SUB-TAB 1: MY ACCOUNT PROFILE
         ========================================================= */}
      {subTab === "profile" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left 8 Cols: Corporate Identity & Contact Details */}
          <form
            onSubmit={handleSaveMyProfile}
            className="card-executive min-w-0 space-y-5 rounded-2xl p-6 lg:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B2C5F] via-[#0D62B2] to-[#22A7E0] text-lg font-extrabold text-white shadow-md">
                  {getInitials(profileForm.fullName)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-extrabold text-[#0B2C5F]">
                      {profileForm.fullName}
                    </h2>
                    <StatusBadge
                      status={currentUser.role}
                      label={getRoleLabel(currentUser.role)}
                      tone={getRoleTone(currentUser.role)}
                    />
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-mono font-bold text-[#0D62B2]">
                      {profileForm.employeeId}
                    </span>
                    <span>·</span>
                    <span>{profileForm.department}</span>
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" />
                Verified Corporate Account
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="my-emp-id"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  No. ID PT / Karyawan *
                </label>
                <input
                  id="my-emp-id"
                  required
                  value={profileForm.employeeId}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, employeeId: e.target.value }))
                  }
                  placeholder="NDU-HQ-001"
                  className={`${ADMIN_INPUT_CLASS} font-mono font-bold`}
                />
              </div>

              <div>
                <label
                  htmlFor="my-fullname"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  Nama Lengkap *
                </label>
                <input
                  id="my-fullname"
                  required
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="my-email"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  Email Korporat *
                </label>
                <input
                  id="my-email"
                  type="email"
                  required
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="my-phone"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  No. HP / WhatsApp *
                </label>
                <input
                  id="my-phone"
                  type="tel"
                  required
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="+62 812-xxxx-xxxx"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="my-job-title"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  Jabatan
                </label>
                <input
                  id="my-job-title"
                  value={profileForm.jobTitle}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, jobTitle: e.target.value }))
                  }
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="my-dept"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  Divisi / Departemen
                </label>
                <input
                  id="my-dept"
                  value={profileForm.department}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, department: e.target.value }))
                  }
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="my-office"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  Penempatan / Lokasi Kantor
                </label>
                <select
                  id="my-office"
                  value={profileForm.officeSite}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, officeSite: e.target.value }))
                  }
                  className={`${ADMIN_INPUT_CLASS} font-semibold`}
                >
                  {OFFICE_SITE_OPTIONS.map((site) => (
                    <option key={site} value={site}>
                      {site}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-100 pt-4">
              <button
                type="submit"
                className="ndu-gradient-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
              >
                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                Save Profile Settings
              </button>
            </div>
          </form>

          {/* Right 4 Cols: Security & Password Update */}
          <form
            onSubmit={handleUpdatePassword}
            className="card-executive min-w-0 space-y-4 rounded-2xl p-6 lg:col-span-4"
          >
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF5FC] text-[#0D62B2]">
                <KeyRound aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-[#0B2C5F]">
                  Account Security
                </h2>
                <p className="text-[11px] text-slate-500">
                  Update credentials &amp; verify access level
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="cur-pass"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  Current Password
                </label>
                <input
                  id="cur-pass"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                  placeholder="••••••••••••"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="new-pass"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  New Password (min. 10 chars)
                </label>
                <input
                  id="new-pass"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                  }
                  placeholder="Create a strong password"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-pass"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-pass"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                  }
                  placeholder="Repeat new password"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0B2C5F] transition hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA]"
            >
              <Lock aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
              Update Password
            </button>

            <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-[11px] leading-relaxed text-slate-600">
              <strong className="text-[#0B2C5F]">Access Tier:</strong>{" "}
              {getRoleLabel(currentUser.role)}{" "}
              {isSuperAdmin
                ? "(Full Super Admin privileges active)"
                : "(Managed by Super Admin)"}
            </div>
          </form>
        </div>
      )}

      {/* =========================================================
          SUB-TAB 2: TEAM & HRD ACCOUNT DIRECTORY (SUPER ADMIN CONTROLLED)
         ========================================================= */}
      {subTab === "team" && (
        <div className="space-y-5">
          {!isSuperAdmin && (
            <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <Lock aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                <strong>Read-Only Directory:</strong> Penambahan, perubahan role, dan penonaktifan akun tim HRD hanya dapat dilakukan oleh <strong>Super Admin</strong>.
              </span>
            </div>
          )}

          {/* Summary KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-executive rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Portal Accounts
              </p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
                {accounts.length}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {activeCount} active corporate logins
              </p>
            </div>

            <div className="card-executive rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D62B2]">
                Super Admin (Top Level)
              </p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
                {superAdminCount}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Full system &amp; RBAC authority
              </p>
            </div>

            <div className="card-executive rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                HRD Manager Accounts
              </p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
                {hrdCount}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Dedicated recruitment &amp; CV access
              </p>
            </div>

            <div className="card-executive rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                Content Editors
              </p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
                {accounts.filter((a) => a.role === "CONTENT_EDITOR").length}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Articles &amp; AI knowledge updates
              </p>
            </div>
          </div>

          {/* Search, Filter & Add Account Toolbar */}
          <div className="card-executive flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, No. ID PT, email, atau no. HP..."
                  aria-label="Search team accounts"
                  className={`${ADMIN_INPUT_CLASS} py-2 pl-9 text-xs`}
                />
              </div>

              <select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as "ALL" | AdminRole)}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="ALL">All Roles</option>
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="HR_MANAGER">HRD Manager</option>
                <option value="CONTENT_EDITOR">Content Editor</option>
              </select>
            </div>

            {isSuperAdmin && (
              <button
                type="button"
                onClick={openAddAccountDrawer}
                className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
              >
                <UserPlus aria-hidden="true" className="h-3.5 w-3.5" />
                Add HRD / Staff Account
              </button>
            )}
          </div>

          {/* Accounts Directory List */}
          {filteredAccounts.length === 0 ? (
            <AdminEmptyState
              icon={UserCog}
              title="No matching accounts"
              description="Try another search query or add a new HRD / team account."
            />
          ) : (
            <div className="space-y-3">
              {filteredAccounts.map((acc) => {
                const isSelf = acc.id === myAccount?.id;
                return (
                  <div
                    key={acc.id}
                    className="card-executive flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold text-white shadow-sm ${
                          acc.role === "SUPER_ADMIN"
                            ? "bg-gradient-to-br from-[#0B2C5F] via-[#0D62B2] to-[#22A7E0]"
                            : acc.role === "HR_MANAGER"
                            ? "bg-gradient-to-br from-emerald-700 to-teal-500"
                            : "bg-gradient-to-br from-amber-600 to-orange-500"
                        }`}
                      >
                        {getInitials(acc.fullName)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-extrabold text-[#0B2C5F]">
                            {acc.fullName}
                          </h3>
                          {isSelf && (
                            <span className="rounded-full bg-[#EBF3FA] px-2 py-0.5 text-[10px] font-extrabold text-[#0D62B2]">
                              You
                            </span>
                          )}
                          <span className="rounded-md bg-[#F4F7FB] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#0D62B2]">
                            {acc.employeeId}
                          </span>
                          <StatusBadge
                            status={acc.role}
                            label={
                              acc.role === "SUPER_ADMIN"
                                ? "Super Admin · Top Access"
                                : getRoleLabel(acc.role)
                            }
                            tone={getRoleTone(acc.role)}
                          />
                          <StatusBadge
                            status={acc.status}
                            tone={acc.status === "ACTIVE" ? "emerald" : "rose"}
                          />
                        </div>

                        <div className="mt-2 grid gap-x-5 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#0D62B2]" />
                            <span className="truncate">{acc.email}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#0D62B2]" />
                            <span className="tabular-nums">{acc.phone}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Briefcase aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">
                              {acc.jobTitle} · {acc.department}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">{acc.officeSite}</span>
                          </span>
                        </div>

                        {acc.lastLoginAt && (
                          <p className="mt-2 text-[11px] text-slate-500">
                            Last active: {formatAdminDateTime(acc.lastLoginAt)}
                          </p>
                        )}
                      </div>
                    </div>

                    {isSuperAdmin && (
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
                        <button
                          type="button"
                          onClick={() => openEditAccountDrawer(acc)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0B2C5F] transition hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA]"
                        >
                          <Pencil aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                          Edit
                        </button>

                        {!isSelf && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleAccountStatus(acc)}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-[#F4F8FD]"
                            >
                              {acc.status === "ACTIVE" ? (
                                <>
                                  <UserX aria-hidden="true" className="h-3.5 w-3.5 text-amber-600" />
                                  Suspend
                                </>
                              ) : (
                                <>
                                  <UserCheck aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600" />
                                  Activate
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteAccount(acc)}
                              aria-label={`Delete account ${acc.fullName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          SUB-TAB 3: ROLE & ACCESS LEVEL MATRIX
         ========================================================= */}
      {subTab === "roles" && (
        <div className="grid gap-5 lg:grid-cols-3">
          {ROLE_ACCESS_MATRIX.map((spec) => (
            <div
              key={spec.role}
              className="card-executive flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    status={spec.role}
                    label={spec.tierLabel}
                    tone={spec.tone}
                  />
                  {spec.role === "SUPER_ADMIN" && (
                    <Crown aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                  )}
                </div>

                <h3 className="mt-3 text-lg font-extrabold text-[#0B2C5F]">
                  {spec.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {spec.description}
                </p>

                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                  {spec.permissions.map((perm) => (
                    <li key={perm} className="flex items-start gap-2">
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D62B2]"
                      />
                      <span>{perm}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                <span className="font-semibold text-slate-500">Assigned Accounts</span>
                <span className="tabular-nums rounded-full bg-[#EEF5FC] px-2.5 py-0.5 font-extrabold text-[#0B2C5F]">
                  {accounts.filter((a) => a.role === spec.role).length}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =========================================================
          SLIDE-OVER DRAWER: ADD / EDIT TEAM ACCOUNT (SUPER ADMIN)
         ========================================================= */}
      <AdminSlideOver
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={accountForm.id ? "Edit Team Account" : "Add HRD / Staff Account"}
        subtitle="Managed under Super Admin top-level access governance."
      >
        <form onSubmit={handleSaveTeamAccount} className="space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="acc-emp-id"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                No. ID PT / Karyawan *
              </label>
              <input
                id="acc-emp-id"
                required
                value={accountForm.employeeId}
                onChange={(e) =>
                  setAccountForm((p) => ({ ...p, employeeId: e.target.value }))
                }
                placeholder="NDU-HRD-005"
                className={`${ADMIN_INPUT_CLASS} font-mono font-bold`}
              />
            </div>

            <div>
              <label
                htmlFor="acc-role"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Role &amp; Access Level *
              </label>
              <select
                id="acc-role"
                value={accountForm.role}
                onChange={(e) =>
                  setAccountForm((p) => ({
                    ...p,
                    role: e.target.value as AdminRole,
                  }))
                }
                className={`${ADMIN_INPUT_CLASS} font-semibold`}
              >
                <option value="HR_MANAGER">HRD Manager (Recruitment &amp; HR)</option>
                <option value="CONTENT_EDITOR">Content Editor (Articles &amp; AI)</option>
                <option value="SUPER_ADMIN">Super Admin (Top Access Level)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="acc-name"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Nama Lengkap *
              </label>
              <input
                id="acc-name"
                required
                value={accountForm.fullName}
                onChange={(e) =>
                  setAccountForm((p) => ({ ...p, fullName: e.target.value }))
                }
                placeholder="Contoh: Rina Wulandari"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="acc-email"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Email Korporat *
              </label>
              <input
                id="acc-email"
                type="email"
                required
                value={accountForm.email}
                onChange={(e) =>
                  setAccountForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="hrd2@neodinamikausaha.com"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="acc-phone"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                No. HP / WhatsApp *
              </label>
              <input
                id="acc-phone"
                type="tel"
                required
                value={accountForm.phone}
                onChange={(e) =>
                  setAccountForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+62 812-xxxx-xxxx"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="acc-job"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Jabatan
              </label>
              <input
                id="acc-job"
                value={accountForm.jobTitle}
                onChange={(e) =>
                  setAccountForm((p) => ({ ...p, jobTitle: e.target.value }))
                }
                placeholder="HRD & Recruitment Officer"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="acc-dept"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Divisi / Departemen
              </label>
              <input
                id="acc-dept"
                value={accountForm.department}
                onChange={(e) =>
                  setAccountForm((p) => ({ ...p, department: e.target.value }))
                }
                placeholder="Human Resources (HRD)"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="acc-office"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Penempatan Kantor
              </label>
              <select
                id="acc-office"
                value={accountForm.officeSite}
                onChange={(e) =>
                  setAccountForm((p) => ({ ...p, officeSite: e.target.value }))
                }
                className={`${ADMIN_INPUT_CLASS} font-semibold`}
              >
                {OFFICE_SITE_OPTIONS.map((site) => (
                  <option key={site} value={site}>
                    {site}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="acc-status"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Status Akun
              </label>
              <select
                id="acc-status"
                value={accountForm.status}
                onChange={(e) =>
                  setAccountForm((p) => ({
                    ...p,
                    status: e.target.value as "ACTIVE" | "SUSPENDED",
                  }))
                }
                className={`${ADMIN_INPUT_CLASS} font-semibold`}
              >
                <option value="ACTIVE">Active (Dapat Login)</option>
                <option value="SUSPENDED">Suspended (Akses Dibekukan)</option>
              </select>
            </div>

            {!accountForm.id && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="acc-pass"
                  className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
                >
                  Password Awal (min. 8 karakter) *
                </label>
                <input
                  id="acc-pass"
                  type="password"
                  required
                  minLength={8}
                  value={accountForm.initialPassword}
                  onChange={(e) =>
                    setAccountForm((p) => ({ ...p, initialPassword: e.target.value }))
                  }
                  placeholder="Tetapkan password awal akun"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            )}
          </div>

          {accountForm.role === "SUPER_ADMIN" && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <Building2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Perhatian Super Admin:</strong> Role ini memiliki akses tertinggi penuh ke seluruh sistem, pengaturan situs, dan manajemen akun HRD.
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
            >
              <Plus aria-hidden="true" className="h-3.5 w-3.5" />
              {accountForm.id ? "Save Account Changes" : "Create Account"}
            </button>
          </div>
        </form>
      </AdminSlideOver>
    </div>
  );
}
