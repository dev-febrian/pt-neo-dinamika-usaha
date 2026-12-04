"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Building2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { COPY, useLocale } from "@/lib/i18n";
import type { SiteSettingDTO } from "@/lib/types";

interface MagneticButtonProps {
  children: React.ReactNode;
  href: string;
  external?: boolean;
  variant?: "primary" | "secondary";
  className?: string;
}

/**
 * Physics-based Magnetic Button Primitive
 * Pulls smoothly toward pointer on hover and snaps back with elastic overshoot on leave.
 */
function MagneticPillButton({
  children,
  href,
  external = false,
  variant = "secondary",
  className = "",
}: MagneticButtonProps) {
  const pillRef = useRef<HTMLAnchorElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = pillRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);

      gsap.to(el, {
        x: relX * 0.36,
        y: relY * 0.36,
        scale: 1.05,
        duration: 0.4,
        ease: "power3.out",
        overwrite: "auto",
      });

      gsap.to(inner, {
        x: relX * 0.14,
        y: relY * 0.14,
        duration: 0.4,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const handleLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.95,
        ease: "elastic.out(1.15, 0.3)",
        overwrite: "auto",
      });
      gsap.to(inner, {
        x: 0,
        y: 0,
        duration: 0.95,
        ease: "elastic.out(1.15, 0.3)",
        overwrite: "auto",
      });
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);

    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
      gsap.killTweensOf([el, inner]);
    };
  }, []);

  const baseClasses =
    variant === "primary"
      ? "inline-flex items-center justify-center rounded-full bg-white px-4.5 py-2 text-xs font-bold text-[#071E42] shadow-sm transition-colors hover:bg-blue-50"
      : "inline-flex items-center justify-center rounded-full border border-white/25 bg-[#0B2C5F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#22A7E0] hover:bg-[#0D62B2]";

  if (external) {
    return (
      <a
        ref={pillRef}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${baseClasses} ${className}`}
      >
        <span ref={innerRef} className="inline-flex items-center gap-1.5 will-change-transform">
          {children}
        </span>
      </a>
    );
  }

  return (
    <Link ref={pillRef} href={href} className={`${baseClasses} ${className}`}>
      <span ref={innerRef} className="inline-flex items-center gap-1.5 will-change-transform">
        {children}
      </span>
    </Link>
  );
}

/**
 * Clean Standard Corporate Footer with Smooth GSAP Scroll Reveal Curtain Parallax
 * & Magnetic Pill Buttons (no glassmorphism, no grid pattern, no diagonal marquee).
 */
export function SiteFooter({ settings }: { settings: SiteSettingDTO }) {
  const { locale } = useLocale();
  const tf = COPY[locale].footer;
  const footerTriggerRef = useRef<HTMLElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trigger = footerTriggerRef.current;
    const curtain = curtainRef.current;
    if (!trigger || !curtain) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1. Pronounced One-Time Curtain Reveal Entrance (plays once, never reverses on scroll-up)
      gsap.fromTo(
        curtain,
        { yPercent: -36, scale: 0.93, opacity: 0.12 },
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          duration: 1.15,
          ease: "expo.out",
          scrollTrigger: {
            trigger,
            start: "top 92%",
            once: true,
          },
        }
      );

      // 2. Top Corporate Gradient Hairline Center-Outward Reveal (once)
      gsap.fromTo(
        ".footer-accent-line",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "expo.out",
          transformOrigin: "center center",
          scrollTrigger: {
            trigger,
            start: "top 92%",
            once: true,
          },
        }
      );

      // 3. Bold Staggered Upward Entrance for the 4 Corporate Columns (once)
      gsap.fromTo(
        ".footer-reveal-col",
        { y: 64, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.14,
          ease: "expo.out",
          scrollTrigger: {
            trigger,
            start: "top 88%",
            once: true,
          },
        }
      );

      // 4. Bottom Copyright Bar Rise (once)
      gsap.fromTo(
        ".footer-bottom-bar",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          delay: 0.25,
          ease: "power3.out",
          scrollTrigger: {
            trigger,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, footerTriggerRef);

    return () => ctx.revert();
  }, []);

  const whatsappDigits = settings.whatsappPrimary.replace(/[^0-9]/g, "");

  return (
    <footer
      ref={footerTriggerRef}
      className="relative overflow-hidden bg-[#071E42] text-blue-100/80"
    >
      {/* Signature 3-Color Corporate Accent Hairline */}
      <div className="footer-accent-line ndu-gradient-primary relative z-20 h-1 w-full" />

      {/* Cinematic Curtain Reveal Wrapper */}
      <div ref={curtainRef} className="relative">
        {/* Clean Standard 4-Column Corporate Footer Layout */}
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          {/* Column 1: Corporate Identity + Magnetic Quick Buttons */}
          <div className="footer-reveal-col space-y-4">
            <Link href="/" aria-label={settings.companyName} className="inline-block">
              <img
                src="/images/brand/logo-stacked-dark.webp"
                alt={settings.companyName}
                className="h-16 w-auto object-contain sm:h-[70px]"
              />
            </Link>
            <p className="text-sm leading-relaxed text-blue-100/75">
              &ldquo;{settings.tagline}&rdquo; — {tf.taglineSuffix}
            </p>
            <div className="flex flex-wrap gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B2C5F] px-3 py-1 text-[11px] font-semibold text-blue-100">
                <ShieldCheck className="h-3.5 w-3.5 text-[#22A7E0]" />
                KAN · LSSM-072-IDN
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B2C5F] px-3 py-1 text-[11px] font-semibold text-blue-100">
                UKAS 5965 · IAF
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <MagneticPillButton href="/#inquiry" variant="primary">
                <span>{tf.links.inquiry}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticPillButton>
              <MagneticPillButton
                href={`https://wa.me/${whatsappDigits}`}
                external
                variant="secondary"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#7DD3FC]" />
                <span>24/7 WA</span>
              </MagneticPillButton>
            </div>
          </div>

          {/* Column 2: Core Services */}
          <div className="footer-reveal-col">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-white">
              {tf.servicesHeading}
            </h3>
            <ul className="space-y-2 text-sm text-blue-100/78">
              <li>
                <Link href="/#services" className="transition hover:text-white">
                  Marine Draft Survey
                </Link>
              </li>
              <li>
                <Link href="/#services" className="transition hover:text-white">
                  Marine Bunker Survey
                </Link>
              </li>
              <li>
                <Link href="/#services" className="transition hover:text-white">
                  Loading &amp; Unloading Supervision
                </Link>
              </li>
              <li>
                <Link href="/#services" className="transition hover:text-white">
                  Project Cargo &amp; Lashing Survey
                </Link>
              </li>
              <li>
                <Link href="/#services" className="transition hover:text-white">
                  Steel Product &amp; Pre-Loading
                </Link>
              </li>
              <li>
                <Link href="/#services" className="transition hover:text-white">
                  Coal Sampling &amp; Lab Analysis
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="footer-reveal-col">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-white">
              {tf.companyHeading}
            </h3>
            <ul className="space-y-2 text-sm text-blue-100/78">
              <li>
                <Link href="/#about" className="transition hover:text-white">
                  {tf.links.about}
                </Link>
              </li>
              <li>
                <Link href="/#activities" className="transition hover:text-white">
                  {tf.links.activities}
                </Link>
              </li>
              <li>
                <Link href="/#legals" className="transition hover:text-white">
                  {tf.links.legals}
                </Link>
              </li>
              <li>
                <Link href="/#clients" className="transition hover:text-white">
                  {tf.links.clients}
                </Link>
              </li>
              <li>
                <Link href="/articles" className="transition hover:text-white">
                  {tf.links.articles}
                </Link>
              </li>
              {settings.careersEnabled && (
                <li>
                  <Link href="/careers" className="transition hover:text-white">
                    {tf.links.careers}
                  </Link>
                </li>
              )}
              <li>
                <Link href="/#inquiry" className="transition hover:text-white">
                  {tf.links.inquiry}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Offices & Contacts */}
          <div className="footer-reveal-col">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-white">
              {tf.officesHeading}
            </h3>
            <ul className="space-y-3 text-xs leading-relaxed text-blue-100/78">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#22A7E0]" />
                <div>
                  <p className="font-bold text-white">{tf.headOfficeLabel}</p>
                  <p>{settings.officeAddress}</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22A7E0]" />
                <div>
                  <p className="font-bold text-white">{tf.operationSiteLabel}</p>
                  <p>Jl. Citandui No. 18, Kebomas, Gresik - Indonesia</p>
                  <p className="text-blue-200">+62-813-9963-5721</p>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#22A7E0]" />
                <span>
                  {settings.officePhone} · {settings.whatsappPrimary}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#22A7E0]" />
                <a
                  href={`mailto:${settings.emailMarketing}`}
                  className="transition hover:text-white"
                >
                  {settings.emailMarketing}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Partnership Bar */}
        <div className="footer-bottom-bar border-t border-white/10 py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-blue-200/75 sm:flex-row sm:px-6 lg:px-8">
            <p>
              © {new Date().getFullYear()} {settings.companyName}. {tf.copyrightSuffix}
            </p>
            <p>{tf.partnershipNote}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
