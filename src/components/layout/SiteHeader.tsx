"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Globe, Menu, X } from "lucide-react";
import { COPY, useLocale } from "@/lib/i18n";
import type { SiteSettingDTO } from "@/lib/types";

interface SiteHeaderProps {
  settings: SiteSettingDTO;
  openJobsCount?: number;
}

export function SiteHeader({ settings, openJobsCount = 0 }: SiteHeaderProps) {
  const { locale, setLocale } = useLocale();
  const t = COPY[locale].nav;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 44);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 w-full">
      {/* Skip to Main Content for Keyboard & Screen Reader Users */}
      <a
        href="#main-content"
        className="pointer-events-auto sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-[#0B2C5F] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#22A7E0]"
      >
        {locale === "id" ? "Loncat ke konten utama" : "Skip to main content"}
      </a>

      {/* Forma-style Floating Glass Container Wrapper */}
      <div
        className={`w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled ? "px-4 pt-3.5 sm:px-6 lg:px-8" : "px-0 pt-0"
        }`}
      >
        <div
          className={`pointer-events-auto mx-auto transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled
              ? "floating-glass-nav max-w-6xl rounded-full px-4 py-2.5 sm:px-6"
              : "glass-header max-w-full rounded-none border-b border-slate-200/80 px-4 py-3.5 shadow-[0_6px_24px_-16px_rgba(11,44,95,0.18)] sm:px-6 lg:px-8"
          }`}
        >
          <div
            className={`mx-auto flex items-center justify-between transition-all duration-500 ${
              scrolled ? "max-w-full" : "max-w-7xl"
            }`}
          >
            {/* Official Horizontal Brand Lockup */}
            <Link
              href="/"
              aria-label={settings.companyName}
              className="group flex shrink-0 items-center"
            >
              <img
                src="/images/brand/logo-horizontal.webp"
                alt={settings.companyName}
                className={`w-auto object-contain transition-all duration-500 group-hover:opacity-95 ${
                  scrolled ? "h-6 sm:h-7" : "h-7 sm:h-9"
                }`}
              />
            </Link>

            {/* Centered Navigation Links */}
            <nav className="hidden items-center gap-5 whitespace-nowrap text-sm font-semibold text-[#0B2C5F]/85 xl:gap-6 lg:flex">
              <Link href="/#about" className="transition hover:text-[#0D62B2]">
                {t.about}
              </Link>
              <Link href="/#services" className="transition hover:text-[#0D62B2]">
                {t.services}
              </Link>
              <Link href="/#protocol" className="transition hover:text-[#0D62B2]">
                {t.assurance}
              </Link>
              <Link href="/#industries" className="transition hover:text-[#0D62B2]">
                {t.industries}
              </Link>
              <Link href="/articles" className="transition hover:text-[#0D62B2]">
                {t.articles}
              </Link>
              {settings.careersEnabled && (
                <Link
                  href="/careers"
                  className="inline-flex items-center gap-1.5 transition hover:text-[#0D62B2]"
                >
                  {t.careers}
                  {openJobsCount > 0 && (
                    <span className="rounded-full bg-[#0D62B2]/12 px-2 py-0.5 text-[11px] font-bold text-[#0D62B2]">
                      {openJobsCount}
                    </span>
                  )}
                </Link>
              )}
            </nav>

            {/* Right Controls: Integrated EN | ID Toggle + Primary Action */}
            <div className="hidden items-center gap-3 lg:flex">
              <div
                role="group"
                className="inline-flex items-center gap-1 rounded-full border border-[#0B2C5F]/15 bg-white/80 p-0.5 pl-2 text-[11px] font-bold shadow-xs"
                aria-label="Language Switcher"
              >
                <Globe aria-hidden="true" className="mr-0.5 h-3.5 w-3.5 text-[#0D62B2]" />
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  aria-pressed={locale === "en"}
                  className={`rounded-full px-2.5 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                    locale === "en"
                      ? "bg-[#0B2C5F] text-white"
                      : "text-slate-600 hover:text-[#0B2C5F]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("id")}
                  aria-pressed={locale === "id"}
                  className={`rounded-full px-2.5 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                    locale === "id"
                      ? "bg-[#0B2C5F] text-white"
                      : "text-slate-600 hover:text-[#0B2C5F]"
                  }`}
                >
                  ID
                </button>
              </div>

              <Link
                href="/#inquiry"
                className={`ndu-gradient-primary btn-light-sweep inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full font-semibold text-white shadow-md shadow-[#0B2C5F]/25 transition-all duration-300 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 ${
                  scrolled ? "px-4 py-2 text-xs" : "px-5 py-2.5 text-sm"
                }`}
              >
                {t.cta}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Mobile Controls */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setLocale(locale === "en" ? "id" : "en")}
                aria-label={
                  locale === "en" ? "Switch language to Indonesian" : "Ganti bahasa ke Inggris"
                }
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/85 px-2.5 py-1.5 text-[11px] font-bold text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                <Globe aria-hidden="true" className="h-3 w-3 text-[#0D62B2]" />
                {locale.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                className="inline-flex items-center justify-center rounded-full border border-slate-200/80 bg-white/85 p-2 text-[#0B2C5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Floating Glass Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label={locale === "id" ? "Navigasi mobile" : "Mobile navigation"}
            className={`pointer-events-auto mx-auto mt-2 overflow-hidden transition-all lg:hidden ${
              scrolled
                ? "floating-glass-nav max-w-5xl rounded-3xl px-5 pb-5 pt-4"
                : "border-b border-slate-200 bg-white/95 px-4 pb-6 pt-3 backdrop-blur-xl"
            }`}
          >
            <div className="flex flex-col gap-3 text-sm font-semibold text-[#0B2C5F]">
              <Link href="/#about" onClick={() => setMobileOpen(false)} className="py-1.5">
                {t.about}
              </Link>
              <Link href="/#services" onClick={() => setMobileOpen(false)} className="py-1.5">
                {t.services}
              </Link>
              <Link href="/#protocol" onClick={() => setMobileOpen(false)} className="py-1.5">
                {t.assurance}
              </Link>
              <Link href="/#industries" onClick={() => setMobileOpen(false)} className="py-1.5">
                {t.industries}
              </Link>
              <Link href="/articles" onClick={() => setMobileOpen(false)} className="py-1.5">
                {t.articles}
              </Link>
              {settings.careersEnabled && (
                <Link
                  href="/careers"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-[#0D62B2]"
                >
                  {t.careers} ({openJobsCount})
                </Link>
              )}
              <Link
                href="/#inquiry"
                onClick={() => setMobileOpen(false)}
                className="ndu-gradient-primary btn-light-sweep mt-2 rounded-full px-5 py-3 text-center text-sm font-semibold text-white"
              >
                {t.cta}
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
