"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  Command,
  Search,
  X,
} from "lucide-react";
import type {
  AdminTabKey,
  BadgeTone,
  ConfirmDialogState,
} from "@/components/admin/admin-types";
import { getStatusTone } from "@/components/admin/admin-types";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TONE_CLASSES: Record<BadgeTone, string> = {
  emerald: "border-emerald-200/80 bg-emerald-50 text-emerald-800",
  amber: "border-amber-200/90 bg-amber-50 text-amber-800",
  ocean: "border-[#BFD8F6] bg-[#EBF3FA] text-[#0D62B2]",
  rose: "border-rose-200/90 bg-rose-50 text-rose-700",
  slate: "border-slate-200 bg-slate-100 text-slate-700",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  ocean: "bg-[#22A7E0]",
  rose: "bg-rose-500",
  slate: "bg-slate-400",
};

export function StatusBadge({
  status,
  label,
  tone,
}: {
  status: string;
  label?: string;
  tone?: BadgeTone;
}) {
  const resolved = tone ?? getStatusTone(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${TONE_CLASSES[resolved]}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[resolved]}`} />
      {label ?? status.replace(/_/g, " ")}
    </span>
  );
}

/**
 * Tactile 3D-Elevated KPI Card
 * - Pure GPU transform tilt (capped at ±3deg, fine pointer only, disabled for reduced-motion)
 * - Soft specular top rim & AERIS-inspired cerulean micro-area sparkline
 */
export function TactileKpiCard({
  label,
  value,
  subtext,
  badge,
  badgeTone = "ocean",
  sparkline,
  icon: Icon,
  onClick,
}: {
  label: string;
  value: string | number;
  subtext: string;
  badge?: string;
  badgeTone?: BadgeTone;
  sparkline?: number[];
  icon: React.ElementType;
  onClick?: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !cardRef.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 5.2,
      ry: (px - 0.5) * 6.4,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  }

  const sparkPath = useMemo(() => {
    if (!sparkline || sparkline.length < 2) return null;
    const max = Math.max(...sparkline, 1);
    const min = Math.min(...sparkline, 0);
    const span = Math.max(max - min, 1);
    const w = 96;
    const h = 32;
    const pts = sparkline.map((v, idx) => {
      const x = (idx / (sparkline.length - 1)) * w;
      const y = h - 4 - ((v - min) / span) * (h - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const line = `M ${pts.join(" L ")}`;
    const area = `${line} L ${w},${h} L 0,${h} Z`;
    return { line, area };
  }, [sparkline]);

  const innerContent = (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-2px)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: tilt.active
          ? "transform 110ms ease-out, box-shadow 250ms ease, border-color 250ms ease"
          : "transform 420ms cubic-bezier(0.22,1,0.36,1), box-shadow 320ms ease, border-color 250ms ease",
      }}
      className="card-executive group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 text-left"
    >
      {/* Dynamic Soft Corporate Specular Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${tilt.mx}% ${tilt.my}%, rgba(34,167,224,0.14), transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold tracking-wide text-slate-600">{label}</p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FC] text-[#0D62B2] transition-colors group-hover:bg-[#0B2C5F] group-hover:text-white">
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>

      <div className="relative z-10 mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="tabular-nums text-3xl font-extrabold tracking-tight text-[#0B2C5F]">
            {value}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {badge && <StatusBadge status={badge} label={badge} tone={badgeTone} />}
            <span className="truncate text-xs text-slate-600">{subtext}</span>
          </div>
        </div>

        {sparkPath && (
          <svg
            width="96"
            height="32"
            viewBox="0 0 96 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0 overflow-visible"
          >
            <defs>
              <linearGradient id={`spark-${label.replace(/\s+/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22A7E0" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#22A7E0" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={sparkPath.area} fill={`url(#spark-${label.replace(/\s+/g, "")})`} />
            <path
              d={sparkPath.line}
              stroke="#0D62B2"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block h-full w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] focus-visible:ring-offset-2"
      >
        {innerContent}
      </button>
    );
  }

  return innerContent;
}

/**
 * Accessible Non-Blocking Confirmation Modal (replaces browser window.confirm)
 */
export function AdminConfirmModal({
  state,
  busy,
  onClose,
}: {
  state: ConfirmDialogState | null;
  busy?: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, busy, onClose]);

  return (
    <AnimatePresence>
      {state && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-confirm-title"
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !busy && onClose()}
            className="fixed inset-0 bg-[#041128]/55 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: EXECUTIVE_EASE }}
            style={{ overscrollBehavior: "contain" }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  state.tone === "danger"
                    ? "bg-rose-50 text-rose-600"
                    : "bg-[#EBF3FA] text-[#0D62B2]"
                }`}
              >
                <AlertTriangle aria-hidden="true" className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  id="admin-confirm-title"
                  className="text-base font-extrabold text-[#0B2C5F]"
                >
                  {state.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {state.description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  await state.onConfirm();
                  onClose();
                }}
                className={`rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 ${
                  state.tone === "danger"
                    ? "bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500"
                    : "ndu-gradient-primary hover:brightness-110 focus-visible:ring-[#22A7E0]"
                }`}
              >
                {busy ? "Processing…" : state.confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Accessible Slide-Over Drawer for Item Inspection & Creation Forms
 */
export function AdminSlideOver({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[70] flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#041128]/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: EXECUTIVE_EASE }}
            style={{ overscrollBehavior: "contain" }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 bg-[#FAFDFE] px-6 py-5">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-extrabold text-[#0B2C5F]">{title}</h2>
                {subtitle && (
                  <p className="mt-0.5 truncate text-xs text-slate-600">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close detail panel"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#0D62B2]/40 hover:text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <div
              data-lenis-prevent
              style={{ overscrollBehavior: "contain" }}
              className="flex-1 overflow-y-auto px-6 py-5"
            >
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export interface CommandPaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  tab: AdminTabKey;
  onSelect: () => void;
}

/**
 * Keyboard-First Command Palette (Ctrl+K / Cmd+K)
 */
export function AdminCommandPalette({
  open,
  onClose,
  items,
}: {
  open: boolean;
  onClose: () => void;
  items: CommandPaletteItem[];
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const timer = window.setTimeout(() => {
      if (window.innerWidth >= 1024) {
        inputRef.current?.focus();
      }
    }, 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.subtitle.toLowerCase().includes(q) ||
          it.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [items, query]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick command search"
          className="fixed inset-0 z-[75] flex items-start justify-center px-4 pt-[12vh]"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#041128]/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.2, ease: EXECUTIVE_EASE }}
            style={{ overscrollBehavior: "contain" }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 transition-colors focus-within:border-[#0D62B2] focus-within:bg-[#FAFDFE]">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0D62B2]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search commands, inquiries, certificates, and applicants"
                placeholder="Jump to tab, vessel, certificate NDU-2026…, or applicant…"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#0B1F3A] placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command search"
                className="rounded-lg border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-500 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                ESC
              </button>
            </div>

            <div
              data-lenis-prevent
              style={{ overscrollBehavior: "contain" }}
              className="max-h-[54vh] overflow-y-auto p-2"
            >
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-slate-500">
                  No matching workspace items for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.onSelect();
                      onClose();
                    }}
                    className="group flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-[#EEF5FC] focus-visible:bg-[#EEF5FC] focus-visible:outline-none"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0D62B2]">
                        {item.group}
                      </span>
                      <p className="truncate text-sm font-bold text-[#0B2C5F]">{item.title}</p>
                      <p className="truncate text-xs text-slate-600">{item.subtitle}</p>
                    </div>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D62B2]"
                    />
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-[#F8FAFC] px-4 py-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Command aria-hidden="true" className="h-3 w-3 text-[#0D62B2]" />
                Quick Navigation &amp; Global Record Search
              </span>
              <span className="tabular-nums">{filtered.length} results</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FC] text-[#0D62B2]">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </div>
      <h3 className="mt-3.5 text-sm font-extrabold text-[#0B2C5F]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-600">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="ndu-gradient-primary mt-4 rounded-full px-4 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
