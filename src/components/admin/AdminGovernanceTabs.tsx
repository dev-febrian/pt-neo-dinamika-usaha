"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Compass,
  FileDown,
  Globe,
  Layers,
  Pencil,
  PhoneCall,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { AuditLogDTO, SiteSettingDTO } from "@/lib/types";
import {
  ADMIN_INPUT_CLASS,
  exportRowsToCsv,
  formatAdminDateTime,
} from "@/components/admin/admin-types";
import {
  type ManagedHomepageService,
  loadHomepageServices,
  resetHomepageServices,
  saveHomepageServices,
} from "@/lib/homepage-services-store";
import { StatusBadge } from "@/components/admin/AdminPrimitives";

type SettingsSection = "brand" | "about" | "services" | "contacts";

/* =========================================================
   1. SITE SETTINGS & HOMEPAGE CMS TAB (with Services Catalog + Unsaved Guard)
   ========================================================= */
export function SettingsTab({
  settings,
  savedSnapshot,
  setSettings,
  busy,
  onSave,
  onNotify,
}: {
  settings: SiteSettingDTO;
  savedSnapshot: SiteSettingDTO;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettingDTO>>;
  busy: boolean;
  onSave: (e: React.FormEvent) => Promise<void>;
  onNotify: (type: "success" | "error", message: string) => void;
}) {
  const [section, setSection] = useState<SettingsSection>("brand");
  const [services, setServices] = useState<ManagedHomepageService[]>(() => loadHomepageServices());
  const [newTitle, setNewTitle] = useState("");
  const [newDetail, setNewDetail] = useState("");
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDetail, setEditDetail] = useState("");

  useEffect(() => {
    setServices(loadHomepageServices());
  }, []);

  const isDirty = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(savedSnapshot),
    [settings, savedSnapshot]
  );

  // Warn before closing/leaving browser tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  function handleAddService() {
    const t = newTitle.trim();
    const d = newDetail.trim();
    if (!t || !d) {
      onNotify("error", "Please enter both a Service Title and Service Description.");
      return;
    }
    const updated = saveHomepageServices([
      ...services,
      {
        code: String(services.length + 1).padStart(2, "0"),
        title: t,
        detail: d,
        isCustom: true,
      },
    ]);
    setServices(updated);
    setNewTitle("");
    setNewDetail("");
    onNotify("success", `Service “${t}” added and synced to Homepage & Inquiry dropdown.`);
  }

  function handleSaveEdit(idx: number) {
    const t = editTitle.trim();
    const d = editDetail.trim();
    if (!t || !d) {
      onNotify("error", "Service title and description cannot be empty.");
      return;
    }
    const next = services.map((s, i) => (i === idx ? { ...s, title: t, detail: d } : s));
    setServices(saveHomepageServices(next));
    setEditingIdx(null);
    onNotify("success", `Service “${t}” updated on Homepage.`);
  }

  function handleRemoveService(idx: number) {
    if (services.length <= 1) {
      onNotify("error", "At least one service must remain listed on the Homepage.");
      return;
    }
    const removed = services[idx];
    const next = services.filter((_, i) => i !== idx);
    setServices(saveHomepageServices(next));
    if (editingIdx === idx) setEditingIdx(null);
    onNotify("success", `Service “${removed.title}” removed from Homepage catalog.`);
  }

  function handleResetServices() {
    setServices(resetHomepageServices());
    setEditingIdx(null);
    onNotify("success", "Homepage services restored to the 13 official defaults.");
  }

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Pills for Clean Homepage Management */}
      <div className="card-executive rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2C5F]">
              Homepage Content &amp; Site Settings
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Control Hero copy, About Us narrative, Homepage Service Catalog, 24/7 contacts, and
              portal visibility.
            </p>
          </div>
          {isDirty && <StatusBadge status="UNSAVED" label="Unsaved Settings" tone="amber" />}
        </div>

        <div
          role="tablist"
          aria-label="Site settings sections"
          className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4"
        >
          {(
            [
              { id: "brand", label: "Hero & Brand", icon: Globe },
              { id: "about", label: "About & Profile", icon: Layers },
              {
                id: "services",
                label: `Homepage Services (${services.length})`,
                icon: Compass,
              },
              { id: "contacts", label: "Contacts & Visibility", icon: PhoneCall },
            ] as const
          ).map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                  active
                    ? "ndu-gradient-primary text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#0D62B2]/40 hover:text-[#0B2C5F]"
                }`}
              >
                <tab.icon aria-hidden="true" className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: HOMEPAGE SERVICES CATALOG MANAGER (Instant Live Sync) */}
      {section === "services" ? (
        <div className="space-y-5">
          {/* Add New Service Card */}
          <div className="card-executive rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0B2C5F]">
                  Add New Service to Homepage
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  New services appear immediately in the Homepage Full Scope Grid and the Survey
                  Inquiry dropdown.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetServices}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#0D62B2]/40 hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                Reset Default 13
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label
                  htmlFor="new-srv-title"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Service Name *
                </label>
                <input
                  id="new-srv-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., ISO Tank & LNG Cargo Survey…"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-7">
                <label
                  htmlFor="new-srv-detail"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Scope Summary / Description *
                </label>
                <input
                  id="new-srv-detail"
                  value={newDetail}
                  onChange={(e) => setNewDetail(e.target.value)}
                  placeholder="Short operational scope displayed on Homepage card…"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleAddService}
                className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0]"
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Add Service to Homepage
              </button>
            </div>
          </div>

          {/* Active Services List */}
          <div className="card-executive overflow-hidden rounded-2xl">
            <div className="admin-panel-header border-b border-slate-100 px-5 py-3.5">
              <h3 className="text-sm font-extrabold text-[#0B2C5F]">
                Active Homepage Service Portfolio ({services.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {services.map((srv, idx) => {
                const isEditing = editingIdx === idx;
                return (
                  <div
                    key={`${srv.code}-${srv.title}`}
                    className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    {isEditing ? (
                      <div className="grid flex-1 gap-2.5 sm:grid-cols-12">
                        <input
                          aria-label="Edit service title"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className={`${ADMIN_INPUT_CLASS} sm:col-span-5`}
                        />
                        <input
                          aria-label="Edit service description"
                          value={editDetail}
                          onChange={(e) => setEditDetail(e.target.value)}
                          className={`${ADMIN_INPUT_CLASS} sm:col-span-7`}
                        />
                      </div>
                    ) : (
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="tabular-nums flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FC] text-xs font-extrabold text-[#0D62B2]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-extrabold text-[#0B2C5F]">
                              {srv.title}
                            </p>
                            {srv.isCustom && (
                              <StatusBadge status="CUSTOM" label="Added" tone="emerald" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">{srv.detail}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex shrink-0 items-center gap-2">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(idx)}
                            className="ndu-gradient-primary rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingIdx(null)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            aria-label={`Edit ${srv.title}`}
                            onClick={() => {
                              setEditingIdx(idx);
                              setEditTitle(srv.title);
                              setEditDetail(srv.detail);
                            }}
                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:border-[#0D62B2]/40 hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
                          >
                            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${srv.title}`}
                            onClick={() => handleRemoveService(idx)}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                          >
                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={onSave} className="space-y-6">
          {/* SECTION 1: HERO & BRAND */}
          {section === "brand" && (
            <div className="card-executive rounded-2xl p-6">
              <h3 className="text-base font-extrabold text-[#0B2C5F]">
                Hero Section &amp; Brand Identity
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Controls primary identity, corporate motto, and Hero narrative shown on Homepage.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="set-company"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Company Name
                  </label>
                  <input
                    id="set-company"
                    value={settings.companyName}
                    onChange={(e) => setSettings((p) => ({ ...p, companyName: e.target.value }))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="set-tagline"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Corporate Motto / Tagline
                  </label>
                  <input
                    id="set-tagline"
                    value={settings.tagline}
                    onChange={(e) => setSettings((p) => ({ ...p, tagline: e.target.value }))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="set-hero-t"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Homepage Hero Headline
                  </label>
                  <input
                    id="set-hero-t"
                    value={settings.heroTitle}
                    onChange={(e) => setSettings((p) => ({ ...p, heroTitle: e.target.value }))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="set-hero-s"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Homepage Hero Subtitle
                  </label>
                  <textarea
                    id="set-hero-s"
                    rows={3}
                    value={settings.heroSubtitle}
                    onChange={(e) => setSettings((p) => ({ ...p, heroSubtitle: e.target.value }))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="set-announce"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Operational Dispatch Notice
                  </label>
                  <input
                    id="set-announce"
                    value={settings.announcementText}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, announcementText: e.target.value }))
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: ABOUT US & CORPORATE PROFILE */}
          {section === "about" && (
            <div className="card-executive rounded-2xl p-6">
              <h3 className="text-base font-extrabold text-[#0B2C5F]">
                About Us &amp; Corporate Editorial Narrative
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Updates Section #about heading and company overview displayed on the Homepage.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="set-about-title"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    About Section Headline
                  </label>
                  <input
                    id="set-about-title"
                    value={settings.aboutTitle}
                    onChange={(e) => setSettings((p) => ({ ...p, aboutTitle: e.target.value }))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="set-about-summary"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    About Company Summary
                  </label>
                  <textarea
                    id="set-about-summary"
                    rows={5}
                    value={settings.aboutSummary}
                    onChange={(e) => setSettings((p) => ({ ...p, aboutSummary: e.target.value }))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: CONTACTS & VISIBILITY CONTROLS */}
          {section === "contacts" && (
            <>
              <div className="card-executive rounded-2xl p-6">
                <h3 className="text-base font-extrabold text-[#0B2C5F]">
                  24/7 Operations Contacts &amp; Head Office
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="set-phone"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      Office Phone
                    </label>
                    <input
                      id="set-phone"
                      type="tel"
                      value={settings.officePhone}
                      onChange={(e) => setSettings((p) => ({ ...p, officePhone: e.target.value }))}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-wa"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      WhatsApp 24/7 Primary
                    </label>
                    <input
                      id="set-wa"
                      type="tel"
                      value={settings.whatsappPrimary}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, whatsappPrimary: e.target.value }))
                      }
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-wa-2"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      WhatsApp Secondary / Operation Site
                    </label>
                    <input
                      id="set-wa-2"
                      type="tel"
                      value={settings.whatsappSecondary}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, whatsappSecondary: e.target.value }))
                      }
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-em-mkt"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      Marketing Email
                    </label>
                    <input
                      id="set-em-mkt"
                      type="email"
                      spellCheck={false}
                      value={settings.emailMarketing}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, emailMarketing: e.target.value }))
                      }
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-em-ops"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      Operations Email
                    </label>
                    <input
                      id="set-em-ops"
                      type="email"
                      spellCheck={false}
                      value={settings.emailOperations}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, emailOperations: e.target.value }))
                      }
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="set-addr"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      Head Office Address
                    </label>
                    <input
                      id="set-addr"
                      value={settings.officeAddress}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, officeAddress: e.target.value }))
                      }
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="card-executive rounded-2xl p-6">
                <h3 className="text-base font-extrabold text-[#0B2C5F]">
                  Portal Visibility Controls
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs font-bold text-[#0B2C5F] transition-colors hover:border-[#0D62B2]/40">
                    <input
                      type="checkbox"
                      checked={settings.announcementEnabled}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, announcementEnabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#0D62B2]"
                    />
                    <span>Announcement Flag</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs font-bold text-[#0B2C5F] transition-colors hover:border-[#0D62B2]/40">
                    <input
                      type="checkbox"
                      checked={settings.careersEnabled}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, careersEnabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#0D62B2]"
                    />
                    <span>Enable Careers Portal</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-bold text-amber-900 transition-colors hover:border-amber-300">
                    <input
                      type="checkbox"
                      checked={settings.maintenanceMode}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, maintenanceMode: e.target.checked }))
                      }
                      className="h-4 w-4 accent-amber-600"
                    />
                    <span>Maintenance Mode</span>
                  </label>
                </div>
              </div>
            </>
          )}

          {/* Persistent Save Footer Bar */}
          <div className="card-executive flex flex-wrap items-center justify-between gap-3 rounded-2xl px-6 py-4">
            <p className="text-xs text-slate-600">
              {isDirty
                ? "You have unsaved Homepage settings ready to publish."
                : "All persisted Homepage settings are synchronized."}
            </p>
            <button
              type="submit"
              disabled={busy}
              className="ndu-gradient-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 disabled:opacity-60"
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              {busy ? "Saving Settings…" : "Save Website Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* =========================================================
   2. SECURITY AUDIT TRAIL TAB (SUPER_ADMIN)
   ========================================================= */
export function AuditTab({
  auditLogs,
  onRefresh,
}: {
  auditLogs: AuditLogDTO[];
  onRefresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        (l.actorEmail ?? "").toLowerCase().includes(q) ||
        l.resourceType.toLowerCase().includes(q) ||
        (l.ipAddress ?? "").toLowerCase().includes(q)
    );
  }, [auditLogs, search]);

  function handleExportCsv() {
    exportRowsToCsv(
      `ndu-security-audit-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Timestamp", "Action", "Actor", "Resource", "Resource ID", "IP Address"],
      filtered.map((l) => [
        l.createdAt,
        l.action,
        l.actorEmail ?? "System",
        l.resourceType,
        l.resourceId ?? "",
        l.ipAddress ?? "",
      ])
    );
  }

  return (
    <div className="space-y-5">
      <div className="card-executive rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF5FC] text-[#0D62B2]">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#0B2C5F]">
                Security Audit Trail &amp; Active Posture
              </h2>
              <p className="text-xs text-slate-600">
                Immutable activity log covering auth, approvals, CV downloads, and site settings.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
            >
              <FileDown aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => void onRefresh()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B2C5F] transition-colors hover:bg-[#EBF3FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
            >
              <Activity aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:grid-cols-2">
          {[
            "scrypt KDF Password Hashing & Brute-Force Account Lockout",
            "HMAC-SHA256 Signed HttpOnly Sessions with Server Revocation",
            "Strict CSP, HSTS, CSRF Origin Validation & API Rate Limiting",
            "PDF Magic-Byte Verification & Authenticated Private CV Downloads",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card-executive overflow-hidden rounded-2xl">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <div className="relative max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Filter security audit logs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by action, email, resource, IP…"
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0B1F3A] placeholder-slate-400 transition-colors focus:border-[#0D62B2] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]/25"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Resource</th>
                <th className="px-5 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8FAFC]">
                  <td className="tabular-nums whitespace-nowrap px-5 py-3 text-[11px] text-slate-500">
                    {formatAdminDateTime(log.createdAt)}
                  </td>
                  <td className="px-5 py-3 font-bold text-[#0D62B2]">
                    {log.action.replace(/_/g, " ")}
                  </td>
                  <td className="px-5 py-3 font-medium text-[#0B2C5F]">
                    {log.actorEmail ?? "System"}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={log.resourceType} tone="ocean" />
                  </td>
                  <td className="tabular-nums px-5 py-3 text-slate-500">
                    {log.ipAddress ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
