"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import { useLocale } from "@/lib/i18n";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FaqItem {
  id: string;
  question: {
    id: string;
    en: string;
  };
  answer: {
    id: string;
    en: string;
  };
}

const COMPANY_FAQS: FaqItem[] = [
  {
    id: "company-scope",
    question: {
      id: "Apa bidang usaha utama PT. Neo Dinamika Usaha?",
      en: "What is the core business of PT. Neo Dinamika Usaha?",
    },
    answer: {
      id: "PT. Neo Dinamika Usaha adalah perusahaan surveyor independen di Indonesia yang bergerak di bidang Inspection Services, Technical Consulting, dan Laboratory Analysis Services. Seluruh laporan diterbitkan secara objektif sebagai pihak ketiga tanpa benturan kepentingan komersial.",
      en: "PT. Neo Dinamika Usaha is an independent Indonesian marine and cargo surveying company specializing in Inspection Services, Technical Consulting, and Laboratory Analysis Services. Every report is issued impartially as a neutral third party.",
    },
  },
  {
    id: "services-offered",
    question: {
      id: "Layanan survei dan inspeksi apa saja yang tersedia?",
      en: "Which survey and inspection services are available?",
    },
    answer: {
      id: "Kami melayani 13 ruang lingkup resmi termasuk Marine Draft Survey, Marine Bunker Survey, Loading & Unloading Supervision, Lashing & Securing Survey, Steel Product Inspection, Marine Tally, Stuffing & Unstuffing, Pre-Loading Inspection, Hold/Tank Cleanliness, Engine & Hull Survey, Tank Calibration, serta Sampling & Analisis Laboratorium.",
      en: "We deliver 13 official service scopes including Marine Draft Survey, Marine Bunker Survey, Loading & Unloading Supervision, Lashing & Securing Survey, Steel Product Inspection, Marine Tally, Stuffing & Unstuffing, Pre-Loading Inspection, Hold/Tank Cleanliness, Engine & Hull Survey, Tank Calibration, and Laboratory Analysis.",
    },
  },
  {
    id: "port-coverage",
    question: {
      id: "Di pelabuhan mana saja tim surveyor dapat beroperasi?",
      en: "Which Indonesian ports do your surveyors cover?",
    },
    answer: {
      id: "Berpusat di Jakarta (Tanjung Priok) dan Site Operasional Gresik, tim kami melayani seluruh pelabuhan utama Nusantara mulai dari Belawan, Batam, Merak/Cigading, Surabaya/Gresik, Banjarmasin/Taboneo, Balikpapan/Samarinda, Makassar, Morowali, hingga Sorong dengan dispatch 24 jam.",
      en: "Operating from Jakarta (Tanjung Priok) and our Gresik Operation Site, our certified surveyors deploy nationwide across Belawan, Batam, Merak/Cigading, Surabaya/Gresik, Banjarmasin/Taboneo, Balikpapan/Samarinda, Makassar, Morowali, and Sorong with 24/7 dispatch.",
    },
  },
  {
    id: "standards-accreditation",
    question: {
      id: "Standar internasional dan akreditasi apa yang diterapkan?",
      en: "What international standards and accreditations do you follow?",
    },
    answer: {
      id: "Kami menerapkan Sistem Manajemen Mutu ISO 9001:2015 terakreditasi KAN (LSSM-072-IDN) dan UKAS (5965) di bawah pengakuan IAF, serta mengacu pada protokol UNECE, ISO 8217, SS 600, IMO CSS Code, ASTM/ISO, dan Incoterms® 2020.",
      en: "We operate under an ISO 9001:2015 Quality Management System accredited by KAN (LSSM-072-IDN) and UKAS (5965) under IAF, aligned with UNECE, ISO 8217, SS 600, IMO CSS Code, ASTM/ISO, and Incoterms® 2020 standards.",
    },
  },
  {
    id: "mobilization-process",
    question: {
      id: "Bagaimana cara mengajukan survei dan mobilisasi tim?",
      en: "How do we schedule a survey and mobilize a team?",
    },
    answer: {
      id: "Kirimkan jadwal ETA kapal, lokasi pelabuhan, jenis komoditas, dan ruang lingkup survei melalui bagian kontak & formulir di bawah atau WhatsApp 24 jam kami. Operations Desk kami segera menerbitkan penawaran dan menjadwalkan kehadiran surveyor sesuai ETA kapal.",
      en: "Share your vessel ETA, target port, commodity details, and required scope via our contact section below or 24/7 WhatsApp Dispatch. Our Operations Desk promptly issues an official quotation and coordinates surveyor attendance.",
    },
  },
  {
    id: "required-documents",
    question: {
      id: "Dokumen apa yang perlu disiapkan sebelum survei?",
      en: "What documents are required before a survey starts?",
    },
    answer: {
      id: "Umumnya klien menyiapkan Letter of Appointment / Work Order, jadwal kapal (ETA/ETB), serta dokumen terkait seperti Bill of Lading, Packing List, Vessel Particulars & Hydrostatic Table (Draft Survey), Bunker Delivery Note, atau mill certificate untuk produk baja.",
      en: "Clients typically prepare a Letter of Appointment / Work Order, vessel schedule (ETA/ETB), and relevant records such as Bill of Lading, Packing List, Vessel Particulars & Hydrostatic Tables, Bunker Delivery Note, or mill certificates.",
    },
  },
  {
    id: "international-recognition",
    question: {
      id: "Apakah laporan survei diakui untuk perdagangan internasional?",
      en: "Are your inspection reports recognized internationally?",
    },
    answer: {
      id: "Ya. Laporan resmi PT. Neo Dinamika Usaha mengikuti metodologi inspeksi internasional serta didukung kemitraan strategis bersama Admiral Testing Services (M) Sdn Bhd dan Marine Cargo Bureau Far East untuk transaksi ekspor–impor lintas negara.",
      en: "Yes. Reports issued by PT. Neo Dinamika Usaha adhere to international inspection methodologies and are backed by strategic partnerships with Admiral Testing Services (M) Sdn Bhd and Marine Cargo Bureau Far East.",
    },
  },
  {
    id: "certificate-verification",
    question: {
      id: "Bagaimana cara memverifikasi keaslian sertifikat survei?",
      en: "How can we verify a survey certificate's authenticity?",
    },
    answer: {
      id: "Pembeli luar negeri, bank L/C, maupun pemilik kargo dapat memverifikasi nomor sertifikat resmi PT. Neo Dinamika Usaha secara instan melalui Neo Assistance AI di pojok kanan bawah atau menghubungi langsung Operations Desk resmi kami.",
      en: "Overseas buyers, L/C banks, and cargo owners can verify official PT. Neo Dinamika Usaha certificate numbers instantly via Neo Assistance AI in the bottom-right corner or by contacting our official Operations Desk.",
    },
  },
];

export function CompanyFaqSection() {
  const { locale } = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);

  const half = Math.ceil(COMPANY_FAQS.length / 2);
  const leftColumn = COMPANY_FAQS.slice(0, half);
  const rightColumn = COMPANY_FAQS.slice(half);

  const renderColumn = (items: FaqItem[], colOffset: number) => (
    <div className="divide-y divide-slate-200/85 border-b border-slate-200/85">
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const triggerId = `faq-trigger-${item.id}`;

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.5,
              delay: Math.min((colOffset + idx) * 0.04, 0.24),
              ease: EXECUTIVE_EASE,
            }}
          >
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="group flex w-full items-center justify-between gap-4 py-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] focus-visible:ring-offset-2"
              >
                <span
                  className={`text-[15px] font-bold leading-snug transition-colors duration-200 sm:text-[15.5px] ${
                    isOpen
                      ? "text-[#0D62B2]"
                      : "text-[#0B2C5F] group-hover:text-[#0D62B2]"
                  }`}
                >
                  {item.question[locale]}
                </span>

                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen
                      ? "rotate-180 text-[#0D62B2]"
                      : "rotate-0 text-slate-400 group-hover:text-[#0D62B2]"
                  }`}
                />
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: EXECUTIVE_EASE }}
                  className="overflow-hidden"
                >
                  <p className="pb-5 pr-6 text-sm leading-[1.78] text-slate-600">
                    {item.answer[locale]}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <section
      id="faq"
      className="border-b border-slate-200/80 bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Centered Minimalist Editorial Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0D62B2]">
            FAQ
          </p>
          <WordRevealHeading
            key={`faq-${locale}`}
            as="h2"
            text={
              locale === "id"
                ? "Pertanyaan Seputar Perusahaan & Layanan"
                : "Questions Before You Assign a Survey"
            }
            className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0B2C5F] sm:text-4xl"
          />
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-[15px]">
            {locale === "id"
              ? "Jawaban singkat mengenai ruang lingkup inspeksi, cakupan pelabuhan Nusantara, standar akreditasi internasional, dan prosedur operasional PT. Neo Dinamika Usaha."
              : "Quick answers about our independent inspection scopes, Indonesian port coverage, international accreditations, and survey deployment procedures."}
          </p>
        </div>

        {/* Clean Symmetrical 2-Column Accordion Grid (4 Left + 4 Right) */}
        <div className="mt-12 grid gap-x-12 md:grid-cols-2 lg:mt-14 lg:gap-x-16">
          {renderColumn(leftColumn, 0)}
          {renderColumn(rightColumn, half)}
        </div>

        {/* Still Have Questions CTA -> Scrolls to Contact Information (#inquiry) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: EXECUTIVE_EASE }}
          className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/85 bg-[#F6FAFF] px-6 py-5 text-center sm:flex-row sm:px-7 sm:text-left"
        >
          <div>
            <p className="text-sm font-extrabold text-[#0B2C5F] sm:text-[15px]">
              {locale === "id" ? "Masih memiliki pertanyaan?" : "Still have questions?"}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-[13px]">
              {locale === "id"
                ? "Kami membalas dalam empat jam kerja."
                : "We reply within four business hours."}
            </p>
          </div>

          <Link
            href="/#inquiry"
            className="ndu-gradient-primary btn-light-sweep group inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#0B2C5F]/15 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 sm:text-sm"
          >
            <span>{locale === "id" ? "Tanyakan kepada kami" : "Ask us anything"}</span>
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
