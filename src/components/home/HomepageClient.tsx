"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Anchor,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  MessageSquare,
  PhoneCall,
  Send,
  ShieldCheck,
} from "lucide-react";
import { InteractivePortsMap } from "@/components/vectors/InteractivePortsMap";
import { HeroOperationsShowcase } from "@/components/home/HeroOperationsShowcase";
import { AboutEditorialSection } from "@/components/home/AboutEditorialSection";
import {
  ServicesAccordion,
  type CoreServiceItem,
} from "@/components/home/ServicesAccordion";
import {
  ProtocolTimeline,
  type ProtocolStepItem,
} from "@/components/home/ProtocolTimeline";
import { FieldActivitiesGallery } from "@/components/home/FieldActivitiesGallery";
import { FullScopeCarousel } from "@/components/home/FullScopeCarousel";
import { LegalsCardStack } from "@/components/home/LegalsCardStack";
import { ClientsShowcase } from "@/components/home/ClientsShowcase";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import { MotionCard } from "@/components/motion/MotionCard";
import { AnimatedCounter } from "@/components/motion/AnimatedCounter";
import { FloatingDispatchWidget } from "@/components/motion/FloatingDispatchWidget";
import { COPY, useLocale } from "@/lib/i18n";
import { useHomepageServices } from "@/lib/homepage-services-store";
import { OFFICIAL_OFFICES_AND_CONTACTS } from "@/lib/company-profile";
import type { JobPostingDTO, SiteSettingDTO } from "@/lib/types";

interface HomepageClientProps {
  settings: SiteSettingDTO;
  featuredJobs: JobPostingDTO[];
}

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STANDARDS_FRAMEWORK = [
  { code: "UNECE", label: { en: "Draft Survey Protocol", id: "Protokol Draft Survey" } },
  { code: "ISO 8217", label: { en: "Marine Fuel Standard", id: "Standar Bahan Bakar Kapal" } },
  { code: "IMO CSS", label: { en: "Lashing & Securing Code", id: "Kode Lashing & Pengikatan" } },
  { code: "ASTM", label: { en: "Coal & Mineral Testing", id: "Uji Batubara & Mineral" } },
  { code: "SS 600", label: { en: "Bunker Custody Transfer", id: "Transfer Kuantitas Bunker" } },
  { code: "Incoterms®", label: { en: "2020 Trade Assurance", id: "Jaminan Dagang 2020" } },
];

const CORE_SERVICES: CoreServiceItem[] = [
  {
    id: "draft-survey",
    number: "01",
    title: "Marine Draft Survey",
    category: { en: "Quantity Determination", id: "Sertifikasi Kuantitas" },
    description: {
      en: "Precise measurement of vessel displacement before and after loading or discharging to determine dry bulk cargo tonnage with auditable hydrostatic calculations.",
      id: "Pengukuran presisi displacement kapal sebelum dan sesudah bongkar muat untuk menentukan tonase muatan curah kering dengan kalkulasi hidrostatis teraudit.",
    },
    highlights: ["UNECE Standard Methodology", "Initial & Final Draft Reading", "Independent Weight Certificate"],
    image: "/images/services/01-marine-draft-survey.webp",
  },
  {
    id: "bunker-survey",
    number: "02",
    title: "Marine Bunker Survey",
    category: { en: "Fuel Custody Transfer", id: "Verifikasi Bahan Bakar" },
    description: {
      en: "Independent Bunker Quantity Survey (BQS) and representative continuous drip sampling verifying marine fuel quantity, density, and ISO 8217 compliance.",
      id: "Survei kuantitas bahan bakar kapal (BQS) independen dan pengambilan sampel kontinu guna memastikan volume, densitas, dan kesesuaian standar ISO 8217.",
    },
    highlights: ["Tank Sounding & Gauging", "ISO 8217 / SS 600 Protocol", "On/Off Hire ROB Protection"],
    image: "/images/services/02-marine-bunker-survey.webp",
  },
  {
    id: "supervision",
    number: "03",
    title: "Marine Loading & Unloading Supervision",
    category: { en: "Port Operations", id: "Operasional Pelabuhan" },
    description: {
      en: "Continuous 24/7 on-site supervision of cargo handling, hatch sealing, and stevedoring operations to safeguard commercial cargo integrity and vessel turnaround.",
      id: "Pengawasan langsung 24/7 proses bongkar muat, penyegelan palka, dan penanganan kargo di pelabuhan demi menjaga keamanan muatan dan ketepatan jadwal kapal.",
    },
    highlights: ["24/7 On-Board Attendance", "Damage & Loss Prevention", "Daily Executive Reporting"],
    image: "/images/services/03-loading-unloading-supervision.webp",
  },
  {
    id: "tally-survey",
    number: "04",
    title: "Marine Tally Survey",
    category: { en: "Cargo Count Verification", id: "Verifikasi Jumlah Unit" },
    description: {
      en: "Accurate unit counting and continuous cargo movement monitoring during loading and discharging, meticulously reconciled against shipping documents.",
      id: "Penghitungan jumlah unit secara presisi dan pencatatan pergerakan muatan secara kontinu saat bongkar muat yang direkonsiliasi dengan dokumen pengiriman.",
    },
    highlights: ["Zero-Discrepancy Tally", "Document Reconciliation", "Bagged, Breakbulk & Unit Cargo"],
    image: "/images/services/04-marine-tally-survey.webp",
  },
  {
    id: "stuffing-unstuffing",
    number: "05",
    title: "Marine Stuffing & Unstuffing Survey",
    category: { en: "Container Operations", id: "Operasional Kontainer" },
    description: {
      en: "End-to-end supervision of container cleanliness, stowage, packaging integrity, loading/unloading into containers, and official seal verification.",
      id: "Pengawasan menyeluruh kelayakan kontainer, penataan muatan, keutuhan kemasan saat pemuatan/pembongkaran kontainer, serta verifikasi nomor segel resmi.",
    },
    highlights: ["Container Cleanliness Audit", "Stowage & Moisture Check", "Tamper-Evident Seal Record"],
    image: "/images/services/05-stuffing-unstuffing-survey.webp",
  },
  {
    id: "project-cargo",
    number: "06",
    title: "Project Cargo & Lashing Survey",
    category: { en: "Heavy Lift & Securing", id: "Kargo Proyek & Lashing" },
    description: {
      en: "Specialized inspection, lashing/securing evaluation, towing readiness, and heavy-lift supervision for oversized industrial equipment per IMO CSS Code.",
      id: "Inspeksi khusus, evaluasi pengikatan (lashing), kesiapan towing, dan pengawasan heavy-lift untuk peralatan industri berukuran besar sesuai IMO CSS Code.",
    },
    highlights: ["IMO CSS Code Review", "Heavy-Lift & Oversized Cargo", "Lashing & Towing Certificate"],
    image: "/images/services/06-project-cargo-lashing.webp",
  },
  {
    id: "steel-inspection",
    number: "07",
    title: "Steel Product Inspection",
    category: { en: "Industrial QA/QC", id: "Inspeksi Produk Baja" },
    description: {
      en: "Comprehensive pre-loading and discharge inspection for HRC/CRC steel coils, plates, pipes, and billets assessing surface condition, corrosion, and packaging.",
      id: "Inspeksi menyeluruh pra-muat dan bongkar untuk steel coil HRC/CRC, pelat, pipa, dan billet mencakup kondisi permukaan, karat, dimensi, serta kemasan.",
    },
    highlights: ["Surface & Corrosion Audit", "Dimensional & Strapping Check", "Photographic Evidence Dossier"],
    image: "/images/services/07-steel-product-inspection.webp",
  },
  {
    id: "pre-loading",
    number: "08",
    title: "Pre-Loading / Pre-Shipment Survey",
    category: { en: "Pre-Shipment Assurance", id: "Inspeksi Pra-Muat" },
    description: {
      en: "Thorough pre-shipment verification prior to vessel loading confirming cargo readiness, marking, storage conditions, and contractual compliance.",
      id: "Pemeriksaan menyeluruh sebelum pemuatan ke kapal guna memastikan kesiapan barang, penandaan, kondisi penyimpanan, dan kesesuaian spesifikasi kontrak.",
    },
    highlights: ["Pre-Shipment Condition Check", "Marking & Packaging Audit", "Claim Risk Mitigation"],
    image: "/images/services/08-pre-loading-survey.webp",
  },
  {
    id: "coal-sampling",
    number: "09",
    title: "Sampling of Coal & Minerals",
    category: { en: "Sampling & Lab Analysis", id: "Sampling & Analisis Lab" },
    description: {
      en: "Representative coal and mineral sampling with strict chain-of-custody preparation and standardized ASTM/ISO laboratory testing via our Authorized Partnership Laboratory.",
      id: "Pengambilan sampel representatif batubara dan mineral dengan rantai pengawasan ketat serta uji laboratorium ASTM/ISO melalui Authorized Partnership Laboratory.",
    },
    highlights: ["ASTM / ISO Sampling Method", "Proximate & Calorific Analysis", "Authorized Partnership Lab"],
    image: "/images/services/09-coal-mineral-sampling.webp",
  },
  {
    id: "agri-inspection",
    number: "10",
    title: "Agricultural Product Inspection",
    category: { en: "Agri Bulk & Soft Commodities", id: "Inspeksi Produk Agrikultur" },
    description: {
      en: "Independent quality, moisture, cleanliness, and quantity verification for palm products, CPO, grains, animal feed, and export agricultural commodities.",
      id: "Verifikasi independen mutu, kadar air, kebersihan ruang muat, dan kuantitas untuk produk sawit, CPO, biji-bijian, pakan, serta komoditas ekspor pertanian.",
    },
    highlights: ["Moisture & Cleanliness Check", "Bulk & Bagged Agri Cargo", "Export-Import Compliance"],
    image: "/images/services/10-agricultural-inspection.webp",
  },
];

const PROTOCOL_STEPS: ProtocolStepItem[] = [
  {
    step: "01",
    title: {
      en: "24/7 Rapid Dispatch & Scope Confirmation",
      id: "Dispatch Cepat 24 Jam & Konfirmasi Ruang Lingkup",
    },
    summary: {
      en: "Submit your vessel ETA, port terminal, and cargo details. Our operations center confirms methodology, SLA timelines, and assigns certified local surveyors immediately.",
      id: "Kirimkan jadwal ETA kapal, terminal pelabuhan, dan detail muatan. Operations center kami segera mengonfirmasi metode, SLA, dan menugaskan surveyor tersertifikasi.",
    },
    tags: ["24/7 Operations Desk", "Clear Scope & SLA", "Nationwide Readiness"],
  },
  {
    step: "02",
    title: {
      en: "Independent On-Site Inspection & Supervision",
      id: "Inspeksi Lapangan & Pengawasan Independen",
    },
    summary: {
      en: "Qualified marine surveyors perform draft marks reading, bunker tank sounding, lashing checks, or pre-loading steel audits directly at berth or anchorage.",
      id: "Surveyor maritim bersertifikasi melaksanakan pembacaan draft, pengukuran tangki bunker, pengecekan lashing, atau audit baja langsung di dermaga maupun anchorage.",
    },
    tags: ["Calibrated Equipment", "Strict HSE Discipline", "Zero Conflict of Interest"],
  },
  {
    step: "03",
    title: {
      en: "Technical Verification & Laboratory Testing",
      id: "Verifikasi Teknis & Pengujian Laboratorium",
    },
    summary: {
      en: "Field measurements, hydrostatic corrections, and representative cargo samples undergo dual-layer technical QA and standardized laboratory analysis when required.",
      id: "Data pengukuran lapangan, koreksi hidrostatis, dan sampel kargo melalui verifikasi mutu berlapis serta pengujian laboratorium sesuai standar internasional.",
    },
    tags: ["UNECE / ISO / ASTM", "Chain of Custody", "Dual Quality Control"],
  },
  {
    step: "04",
    title: {
      en: "Timely Official Certificate & Report Issuance",
      id: "Penerbitan Sertifikat & Laporan Resmi Tepat Waktu",
    },
    summary: {
      en: "Receive accurate, auditable survey reports, photographic documentation, and verifiable certificates on time to support L/C settlement, insurance, and customs.",
      id: "Dapatkan laporan survei akurat, dokumentasi foto lengkap, serta sertifikat resmi yang dapat diverifikasi online untuk pencairan L/C, asuransi, dan kepabeanan.",
    },
    tags: ["Online Cert Verification", "Commercial Acceptance", "On-Time Delivery"],
  },
];

const INDUSTRIES = [
  {
    id: "maritime",
    name: { en: "Maritime & Shipping", id: "Maritim & Pelayaran" },
    headline: {
      en: "End-to-End Vessel & Port Assurance",
      id: "Jaminan Verifikasi Kapal & Pelabuhan Menyeluruh",
    },
    summary: {
      en: "Supporting shipowners, charterers, P&I clubs, and shipping agents with objective vessel draft surveys, bunker verification, hatch sealing, and turnaround supervision.",
      id: "Mendukung pemilik kapal, charterer, P&I club, dan agen pelayaran melalui draft survey objektif, verifikasi bunker, penyegelan palka, dan pengawasan bongkar muat.",
    },
    services: ["Marine Draft Survey", "Bunker Quantity Survey", "On/Off-Hire & Condition Checks"],
  },
  {
    id: "steel",
    name: { en: "Steel & Industrial Cargo", id: "Baja & Kargo Industri" },
    headline: {
      en: "Protecting High-Value Steel & Project Shipments",
      id: "Melindungi Pengiriman Produk Baja & Kargo Proyek",
    },
    summary: {
      en: "Detailed pre-loading and discharge condition surveys for HRC/CRC coils, plates, pipes, billets, and oversized industrial equipment, backed by IMO CSS lashing verification.",
      id: "Survei kondisi pra-muat dan bongkar untuk steel coil HRC/CRC, pelat, pipa, billet, serta kargo proyek berat dengan verifikasi pengikatan IMO CSS Code.",
    },
    services: ["Steel Product Inspection", "Lashing & Securing Survey", "Pre-Loading Photographic Dossier"],
  },
  {
    id: "mining",
    name: { en: "Coal & Minerals", id: "Batubara & Mineral" },
    headline: {
      en: "Accurate Tonnage & Quality Certification",
      id: "Sertifikasi Tonase & Mutu Komoditas Curah",
    },
    summary: {
      en: "Independent quantity determination and standardized sampling/laboratory analysis for thermal coal, nickel ore, bauxite, and bulk mineral commodities across Nusantara ports.",
      id: "Penentuan kuantitas independen serta pengambilan sampel dan uji laboratorium terstandar untuk batubara, bijih nikel, bauksit, dan mineral curah di seluruh Nusantara.",
    },
    services: ["Mother Vessel & Barge Draft Survey", "Sampling & Lab Analysis", "Loading Supervision"],
  },
  {
    id: "energy",
    name: { en: "Oil, Gas & Marine Fuels", id: "Migas & Bahan Bakar Kapal" },
    headline: {
      en: "Custody Transfer Accuracy & Fuel Integrity",
      id: "Akurasi Custody Transfer & Mutu Bahan Bakar",
    },
    summary: {
      en: "Minimizing commercial loss during fuel oil and liquid bulk transfers through rigorous tank gauging, density/temperature verification, and ISO 8217 laboratory testing.",
      id: "Meminimalkan selisih volume saat transfer bahan bakar kapal dan curah cair melalui pengukuran tangki presisi, verifikasi suhu/densitas, serta uji ISO 8217.",
    },
    services: ["Marine Bunker Survey", "Representative Drip Sampling", "Quantity Dispute Documentation"],
  },
  {
    id: "agri",
    name: { en: "Agricultural Commodities", id: "Komoditas Pertanian" },
    headline: {
      en: "Safeguarding Bulk & Containerized Agri Trade",
      id: "Menjaga Mutu Ekspor–Impor Komoditas Agrikultur",
    },
    summary: {
      en: "Cleanliness inspection, moisture assessment, tally verification, and stuffing supervision for palm products, grains, fertilizers, and export agricultural goods.",
      id: "Pemeriksaan kebersihan ruang muat, pengecekan kadar air, tally akurat, dan pengawasan stuffing untuk produk sawit, biji-bijian, pupuk, dan komoditas ekspor.",
    },
    services: ["Tally & Weight Verification", "Stuffing & Unstuffing", "Container Condition Audit"],
  },
];

export function HomepageClient({ settings, featuredJobs }: HomepageClientProps) {
  const { locale } = useLocale();
  const t = COPY[locale];
  const managedServices = useHomepageServices();

  const rootRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);

  const [selectedIndustry, setSelectedIndustry] = useState(INDUSTRIES[0].id);

  // Inquiry Form State
  const [inquiryForm, setInquiryForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    serviceType: "Marine Draft Survey",
    portLocation: "",
    vesselName: "",
    estimatedDate: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [inquiryFeedback, setInquiryFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setInquiryFeedback(null);

    if (
      !inquiryForm.companyName.trim() ||
      !inquiryForm.contactName.trim() ||
      !inquiryForm.email.trim() ||
      !inquiryForm.phone.trim() ||
      !inquiryForm.portLocation.trim() ||
      !inquiryForm.message.trim()
    ) {
      setInquiryFeedback({
        type: "error",
        text:
          locale === "id"
            ? "Mohon lengkapi semua kolom wajib (*) dengan benar."
            : "Please fill in all required (*) fields accurately.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inquiryForm),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setInquiryFeedback({
          type: "error",
          text: data.error || t.inquiry.errorFallback,
        });
      } else {
        setInquiryFeedback({
          type: "success",
          text:
            locale === "id"
              ? "Permintaan survei berhasil diterima. Tim operasional kami akan segera menghubungi Anda."
              : "Your survey request has been received. Our operations desk will contact you shortly.",
        });
        setInquiryForm({
          companyName: "",
          contactName: "",
          email: "",
          phone: "",
          serviceType: "Marine Draft Survey",
          portLocation: "",
          vesselName: "",
          estimatedDate: "",
          message: "",
        });
      }
    } catch {
      setInquiryFeedback({
        type: "error",
        text: t.inquiry.networkError,
      });
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappDigits = settings.whatsappPrimary.replace(/[^0-9]/g, "");
  const activeIndustry =
    INDUSTRIES.find((i) => i.id === selectedIndustry) ?? INDUSTRIES[0];

  const isDefaultEnglishSubtitle =
    settings.heroSubtitle.startsWith("Certified inspection, technical consulting") ||
    settings.heroSubtitle.startsWith("PT. Neo Dinamika Usaha provides independent");

  const heroSubtitleText =
    locale === "id" && isDefaultEnglishSubtitle
      ? "Inspeksi tersertifikasi, konsultasi teknis, dan analisis laboratorium independen untuk memastikan akurasi, kepatuhan ekspor–impor, dan keamanan kargo di seluruh pelabuhan Indonesia."
      : settings.heroSubtitle;

  const aboutTitleText =
    locale === "id" &&
    settings.aboutTitle === "Trusted Third-Party Verification for Maritime & Industrial Trade"
      ? "Verifikasi Pihak Ketiga Terpercaya untuk Perdagangan Maritim & Industri"
      : settings.aboutTitle;

  const aboutSummaryText =
    locale === "id" && settings.aboutSummary.startsWith("PT. Neo Dinamika Usaha is an independent")
      ? "PT. Neo Dinamika Usaha adalah perusahaan surveyor independen yang berfokus pada inspeksi maritim, pengawasan bongkar muat kargo, konsultasi teknis, dan analisis laboratorium dengan dukungan tenaga ahli tersertifikasi serta respons operasional 24 jam."
      : settings.aboutSummary;

  return (
    <div ref={rootRef} className="relative overflow-x-clip bg-white">
      {/* =========================================================
          SECTION 1: FULL-SCREEN EDITORIAL HERO
         ========================================================= */}
      <HeroOperationsShowcase
        heroSectionRef={heroSectionRef}
        subtitle={heroSubtitleText}
      />

      {/* =========================================================
          SECTION 2: FLOATING INSTITUTIONAL IMPACT STRIP (3-Layer Shadow + Slow Counters)
         ========================================================= */}
      <section className="relative z-20 mx-auto -mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 44 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.75, delay: 0.12, ease: EXECUTIVE_EASE }}
          className="floating-impact-card grid divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        >
          {[
            {
              icon: ShieldCheck,
              value: <AnimatedCounter target={100} suffix="%" durationMs={1500} delayMs={100} />,
              label: t.impact.i1Label,
              desc: t.impact.i1Desc,
            },
            {
              icon: Clock,
              value: <AnimatedCounter target={24} suffix="/7" durationMs={1500} delayMs={220} />,
              label: t.impact.i2Label,
              desc: t.impact.i2Desc,
            },
            {
              icon: Compass,
              value: <AnimatedCounter target={10} suffix="+" durationMs={1500} delayMs={340} />,
              label: t.impact.i3Label,
              desc: t.impact.i3Desc,
            },
            {
              icon: Anchor,
              value: <AnimatedCounter target={10} suffix="+" durationMs={1500} delayMs={460} />,
              label: t.impact.i4Label,
              desc: t.impact.i4Desc,
            },
          ].map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, delay: 0.08 + idx * 0.1, ease: EXECUTIVE_EASE }}
              whileHover={{
                y: -4,
                backgroundColor: "#F8FBFF",
                transition: { duration: 0.65, ease: EXECUTIVE_EASE },
              }}
              className="flex items-start gap-4 p-6 first:rounded-t-2xl last:rounded-b-2xl lg:first:rounded-l-2xl lg:first:rounded-tr-none lg:last:rounded-r-2xl lg:last:rounded-bl-none"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FA] text-[#0D62B2]">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="ndu-text-gradient text-2xl font-extrabold tracking-tight">
                  {item.value}
                </p>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0B2C5F]">
                  {item.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* =========================================================
          SECTION 2.5: INTERNATIONAL STANDARDS & COMPLIANCE FRAMEWORK (Calm Institutional Strip)
         ========================================================= */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_46px_-28px_rgba(11,44,95,0.14)]">
          <div className="flex flex-col divide-y divide-slate-100 lg:flex-row lg:items-stretch lg:divide-x lg:divide-y-0">
            {/* Institutional Anchor Label */}
            <div className="flex shrink-0 items-center gap-3 bg-[#F6FAFF] px-6 py-4 lg:w-60">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B2C5F] text-white shadow-sm">
                <ShieldCheck className="h-4 w-4 text-[#7DD3FC]" />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0D62B2]">
                  {locale === "id" ? "Kepatuhan Global" : "Global Compliance"}
                </p>
                <p className="mt-0.5 text-xs font-extrabold text-[#0B2C5F]">
                  {locale === "id" ? "Standar Internasional" : "International Standards"}
                </p>
              </div>
            </div>

            {/* Clean 6-Column Stationary Framework Grid */}
            <div className="grid flex-1 grid-cols-2 divide-x divide-y divide-slate-100 sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
              {STANDARDS_FRAMEWORK.map((std, idx) => (
                <motion.div
                  key={std.code}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.06,
                    ease: EXECUTIVE_EASE,
                  }}
                  className="group flex flex-col justify-center px-4 py-3.5 transition-colors duration-300 hover:bg-[#F6FAFF]"
                >
                  <span className="text-xs font-extrabold tracking-wide text-[#0B2C5F] transition-colors group-hover:text-[#0D62B2]">
                    {std.code}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium leading-snug text-slate-500">
                    {std.label[locale]}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 3: ABOUT US — FLUID EDITORIAL & ASYMMETRIC BENTO
         ========================================================= */}
      <AboutEditorialSection
        companyName={settings.companyName}
        tagline={settings.tagline}
        aboutTitleText={aboutTitleText}
        aboutSummaryText={aboutSummaryText}
      />

      {/* =========================================================
          SECTION 4: CORE SERVICES (Collapse Card Accordion — 10 Official Services)
         ========================================================= */}
      <ServicesAccordion
        services={CORE_SERVICES}
        onSelectService={(title) =>
          setInquiryForm((prev) => ({ ...prev, serviceType: title }))
        }
      />

      {/* =========================================================
          SECTION 4.5: COMPLETE SCOPE OF 13 OFFICIAL SERVICES (Linear Carousel)
         ========================================================= */}
      <FullScopeCarousel
        onSelectService={(title) =>
          setInquiryForm((prev) => ({ ...prev, serviceType: title }))
        }
      />

      {/* =========================================================
          SECTION 4.8: FIELD ACTIVITIES (Reveal Image Mask + Gallery Scroll Animation)
         ========================================================= */}
      <FieldActivitiesGallery />

      {/* =========================================================
          SECTION 5: STEP "HOW IT WORKS" TIMELINE (Assurance Protocol)
         ========================================================= */}
      <ProtocolTimeline steps={PROTOCOL_STEPS} />

      {/* =========================================================
          SECTION 6: INTERACTIVE INDUSTRIES & INTERACTIVE PORT MAP
         ========================================================= */}
      <section
        id="industries"
        className="border-y border-slate-200/80 bg-[#F4F7FB] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
              {t.industries.eyebrow}
            </p>
            <WordRevealHeading
              key={`ind-${locale}`}
              as="h2"
              text={t.industries.heading}
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl"
            />
          </div>

          <div
            role="tablist"
            aria-label={t.industries.eyebrow}
            className="mt-8 flex flex-wrap gap-2.5"
          >
            {INDUSTRIES.map((ind) => {
              const active = ind.id === activeIndustry.id;
              return (
                <motion.button
                  key={ind.id}
                  id={`industry-tab-${ind.id}`}
                  role="tab"
                  aria-selected={active}
                  aria-controls="industry-tabpanel"
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedIndustry(ind.id)}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] focus-visible:ring-offset-2 ${
                    active
                      ? "ndu-gradient-primary text-white shadow-md shadow-[#0B2C5F]/15"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-[#0D62B2]/40 hover:text-[#0B2C5F]"
                  }`}
                >
                  {ind.name[locale]}
                </motion.button>
              );
            })}
          </div>

          <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12">
            <MotionCard
              hoverLift={false}
              className="card-executive flex flex-col justify-between rounded-3xl p-7 lg:col-span-5"
            >
              <div
                id="industry-tabpanel"
                role="tabpanel"
                aria-labelledby={`industry-tab-${activeIndustry.id}`}
                className="relative z-20"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeIndustry.id}-${locale}`}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.55, ease: EXECUTIVE_EASE }}
                  >
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#EBF3FA] px-3.5 py-1 text-xs font-bold text-[#0D62B2]">
                      <Building2 className="h-3.5 w-3.5" />
                      {activeIndustry.name[locale]}
                    </div>
                    <h3 className="mt-4 text-2xl font-extrabold text-[#0B2C5F]">
                      {activeIndustry.headline[locale]}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {activeIndustry.summary[locale]}
                    </p>

                    <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {t.industries.deliverables}
                      </p>
                      {activeIndustry.services.map((srv) => (
                        <div
                          key={srv}
                          className="flex items-center gap-2.5 text-sm font-semibold text-[#0B2C5F]"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22A7E0]" />
                          {srv}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="relative z-20 mt-8">
                <Link
                  href="/#inquiry"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#0D62B2] transition hover:text-[#0B2C5F]"
                >
                  {t.industries.consultLink}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </MotionCard>

            {/* Interactive Indonesia Port Coverage Map */}
            <MotionCard
              delay={0.12}
              hoverLift={false}
              className="card-executive rounded-3xl p-6 sm:p-7 lg:col-span-7"
            >
              <div className="relative z-20">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#0B2C5F]">
                    {t.industries.mapHeader}
                  </span>
                  <span className="rounded-full bg-[#EBF3FA] px-3 py-1 font-semibold text-[#0D62B2]">
                    {t.industries.mapHint}
                  </span>
                </div>
                <InteractivePortsMap />
              </div>
            </MotionCard>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 6.5: LEGALS & LICENSES (Scrollable Card Stack)
         ========================================================= */}
      <LegalsCardStack />

      {/* =========================================================
          SECTION 6.8: CLIENTS & PARTNERSHIPS (Blurred Marquee + Linear Carousel)
         ========================================================= */}
      <ClientsShowcase />

      {/* =========================================================
          SECTION 7: LIVE CAREERS SHOWCASE
         ========================================================= */}
      {settings.careersEnabled && (
        <section className="bg-white py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0D62B2]">
                  {t.careers.eyebrow}
                </p>
                <WordRevealHeading
                  key={`car-${locale}`}
                  as="h2"
                  text={t.careers.heading}
                  className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl"
                />
              </div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/careers"
                  className="inline-flex items-center gap-2 rounded-full border border-[#0D62B2]/30 bg-[#EBF3FA] px-5 py-2.5 text-sm font-bold text-[#0B2C5F] transition hover:bg-[#0D62B2] hover:text-white"
                >
                  <Briefcase className="h-4 w-4" />
                  {t.careers.viewAll} ({featuredJobs.length})
                </Link>
              </motion.div>
            </div>

            {featuredJobs.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-[#F4F7FB] p-10 text-center text-sm text-slate-500">
                {t.careers.empty}
              </div>
            ) : (
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredJobs.slice(0, 3).map((job, idx) => (
                  <MotionCard key={job.id} delay={idx * 0.12} className="h-full rounded-2xl">
                    <Link
                      href={`/careers?job=${job.slug}`}
                      className="card-executive group relative z-20 flex h-full flex-col justify-between rounded-2xl p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="rounded-full bg-[#EBF3FA] px-3 py-1 font-bold text-[#0D62B2]">
                            {job.department}
                          </span>
                          <span className="font-semibold text-slate-600">
                            {job.employmentType.replace("_", " ")}
                          </span>
                        </div>
                        <h3 className="mt-4 text-lg font-extrabold text-[#0B2C5F] transition group-hover:text-[#0D62B2]">
                          {job.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{job.summary}</p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-[#22A7E0]" />
                          <span className="line-clamp-1">{job.location}</span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#0D62B2]">
                          {t.careers.apply} <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  </MotionCard>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* =========================================================
          SECTION 8: 3-COLOR GRADIENT CTA & SURVEY INQUIRY FORM
         ========================================================= */}
      <section id="inquiry" className="ndu-hero-aurora relative py-20 lg:py-24">
        <div className="editorial-dots pointer-events-none absolute inset-0 opacity-30" />
        <div className="grain-overlay pointer-events-none absolute inset-0" />

        <div className="relative mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 text-white lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7DD3FC]">
              {t.inquiry.eyebrow}
            </p>
            <WordRevealHeading
              key={`inq-${locale}`}
              as="h2"
              text={t.inquiry.heading}
              className="text-3xl font-extrabold leading-tight sm:text-4xl"
            />
            <p className="text-sm leading-relaxed text-blue-100/90 sm:text-base">
              {t.inquiry.subtitle}
            </p>

            <div className="space-y-3.5 pt-2">
              <MotionCard delay={0.1} spotlight={false} className="rounded-2xl">
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-on-navy flex items-center justify-between rounded-2xl p-4 transition hover:bg-white/20"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#0B2C5F]">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-blue-100">{t.inquiry.waLabel}</p>
                      <p className="text-base font-bold text-white">{settings.whatsappPrimary}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-white" />
                </a>
              </MotionCard>

              <MotionCard delay={0.18} spotlight={false} className="rounded-2xl">
                <div className="glass-on-navy flex items-start gap-3.5 rounded-2xl p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <PhoneCall className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-blue-100">{t.inquiry.phoneLabel}</p>
                    <p className="text-base font-bold text-white">{settings.officePhone}</p>
                    <p className="text-xs text-blue-100/85">
                      {OFFICIAL_OFFICES_AND_CONTACTS.operationSite.label}:{" "}
                      {OFFICIAL_OFFICES_AND_CONTACTS.operationSite.address} (
                      {OFFICIAL_OFFICES_AND_CONTACTS.operationSite.phone})
                    </p>
                  </div>
                </div>
              </MotionCard>

              <MotionCard delay={0.24} spotlight={false} className="rounded-2xl">
                <div className="glass-on-navy rounded-2xl p-4 text-xs text-blue-100">
                  <p className="font-bold text-white">{t.inquiry.directChannels}</p>
                  <p className="mt-1 text-[11px] font-medium text-blue-100/90">
                    {OFFICIAL_OFFICES_AND_CONTACTS.whatsappNumbers.join(" · ")}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#7DD3FC]">
                    {OFFICIAL_OFFICES_AND_CONTACTS.emails.join(" · ")}
                  </p>
                </div>
              </MotionCard>
            </div>
          </div>

          <div className="lg:col-span-7">
            <MotionCard
              delay={0.12}
              hoverLift={false}
              spotlight={false}
              className="rounded-3xl bg-white p-6 shadow-[0_32px_72px_-20px_rgba(4,16,38,0.48)] sm:p-9"
            >
              <form onSubmit={handleInquirySubmit}>
                <h3 className="text-xl font-extrabold text-[#0B2C5F]">{t.inquiry.formTitle}</h3>
                <p className="mt-1 text-xs text-slate-600">{t.inquiry.formSubtitle}</p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inq-company"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {t.inquiry.fields.companyName}
                    </label>
                    <input
                      id="inq-company"
                      required
                      type="text"
                      value={inquiryForm.companyName}
                      onChange={(e) =>
                        setInquiryForm((p) => ({ ...p, companyName: e.target.value }))
                      }
                      placeholder={t.inquiry.fields.companyPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="inq-contact"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {t.inquiry.fields.contactName}
                    </label>
                    <input
                      id="inq-contact"
                      required
                      type="text"
                      value={inquiryForm.contactName}
                      onChange={(e) =>
                        setInquiryForm((p) => ({ ...p, contactName: e.target.value }))
                      }
                      placeholder={t.inquiry.fields.contactPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-email"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {t.inquiry.fields.email}
                    </label>
                    <input
                      id="inq-email"
                      required
                      type="email"
                      value={inquiryForm.email}
                      onChange={(e) => setInquiryForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder={t.inquiry.fields.emailPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="inq-phone"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {t.inquiry.fields.phone}
                    </label>
                    <input
                      id="inq-phone"
                      required
                      type="tel"
                      value={inquiryForm.phone}
                      onChange={(e) => setInquiryForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder={t.inquiry.fields.phonePlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-service"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {t.inquiry.fields.serviceType}
                    </label>
                    <select
                      id="inq-service"
                      value={inquiryForm.serviceType}
                      onChange={(e) =>
                        setInquiryForm((p) => ({ ...p, serviceType: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                    >
                      <optgroup
                        label={locale === "id" ? "10 Layanan Survei Inti" : "Core Survey Services"}
                      >
                        {CORE_SERVICES.map((s) => (
                          <option key={`core-${s.id}`} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup
                        label={
                          locale === "id"
                            ? "Ruang Lingkup Layanan Resmi"
                            : "Full Scope — Official Services"
                        }
                      >
                        {managedServices.map((s) => (
                          <option key={`scope-${s.code}-${s.title}`} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inq-port"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {t.inquiry.fields.portLocation}
                    </label>
                    <input
                      id="inq-port"
                      required
                      type="text"
                      value={inquiryForm.portLocation}
                      onChange={(e) =>
                        setInquiryForm((p) => ({ ...p, portLocation: e.target.value }))
                      }
                      placeholder={t.inquiry.fields.portPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-vessel"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {t.inquiry.fields.vesselName}
                    </label>
                    <input
                      id="inq-vessel"
                      type="text"
                      value={inquiryForm.vesselName}
                      onChange={(e) =>
                        setInquiryForm((p) => ({ ...p, vesselName: e.target.value }))
                      }
                      placeholder={t.inquiry.fields.vesselPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-eta"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {t.inquiry.fields.estimatedDate}
                    </label>
                    <input
                      id="inq-eta"
                      type="date"
                      value={inquiryForm.estimatedDate}
                      onChange={(e) =>
                        setInquiryForm((p) => ({ ...p, estimatedDate: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="inq-message"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    {t.inquiry.fields.message}
                  </label>
                  <textarea
                    id="inq-message"
                    required
                    rows={3}
                    value={inquiryForm.message}
                    onChange={(e) => setInquiryForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder={t.inquiry.fields.messagePlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
                  />
                </div>

                {inquiryFeedback && (
                  <div
                    role={inquiryFeedback.type === "error" ? "alert" : "status"}
                    aria-live="polite"
                    className={`mt-4 rounded-xl border p-3.5 text-sm font-medium ${
                      inquiryFeedback.type === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-rose-200 bg-rose-50 text-rose-800"
                    }`}
                  >
                    {inquiryFeedback.text}
                  </div>
                )}

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  className="ndu-gradient-primary btn-light-sweep mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0B2C5F]/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? t.inquiry.submitting : t.inquiry.submit}
                </motion.button>
              </form>
            </MotionCard>
          </div>
        </div>
      </section>

      {/* Floating 24/7 Operations Dispatch Widget */}
      <FloatingDispatchWidget settings={settings} />
    </div>
  );
}
