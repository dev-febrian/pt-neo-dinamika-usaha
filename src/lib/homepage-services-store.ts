"use client";

import { useEffect, useState } from "react";
import { OFFICIAL_THIRTEEN_SERVICES } from "@/lib/company-profile";

export interface ManagedHomepageService {
  code: string;
  title: string;
  detail: string;
  isCustom?: boolean;
}

const STORAGE_KEY = "ndu_homepage_services_catalog_v1";
const SYNC_EVENT = "ndu-homepage-services-updated";

export function getDefaultHomepageServices(): ManagedHomepageService[] {
  return OFFICIAL_THIRTEEN_SERVICES.map((s) => ({
    code: s.code,
    title: s.title,
    detail: s.detail,
    isCustom: false,
  }));
}

export function loadHomepageServices(): ManagedHomepageService[] {
  if (typeof window === "undefined") return getDefaultHomepageServices();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultHomepageServices();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return getDefaultHomepageServices();
    }
    const clean = parsed
      .filter(
        (item): item is ManagedHomepageService =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as ManagedHomepageService).title === "string" &&
          typeof (item as ManagedHomepageService).detail === "string"
      )
      .map((item, idx) => ({
        code: String(idx + 1).padStart(2, "0"),
        title: item.title.trim(),
        detail: item.detail.trim(),
        isCustom: Boolean(item.isCustom),
      }))
      .filter((item) => item.title.length > 0);
    return clean.length > 0 ? clean : getDefaultHomepageServices();
  } catch {
    return getDefaultHomepageServices();
  }
}

export function saveHomepageServices(services: ManagedHomepageService[]): ManagedHomepageService[] {
  const normalized = services.map((s, idx) => ({
    code: String(idx + 1).padStart(2, "0"),
    title: s.title.trim(),
    detail: s.detail.trim(),
    isCustom: Boolean(s.isCustom),
  }));
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }
  return normalized;
}

export function resetHomepageServices(): ManagedHomepageService[] {
  const defaults = getDefaultHomepageServices();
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

/**
 * React hook keeping Homepage Full Scope Grid, Inquiry Select dropdown,
 * and Admin Site Settings Service Catalog automatically synchronized.
 */
export function useHomepageServices(): ManagedHomepageService[] {
  const [services, setServices] = useState<ManagedHomepageService[]>(() =>
    getDefaultHomepageServices()
  );

  useEffect(() => {
    const sync = () => setServices(loadHomepageServices());
    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return services;
}
