"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "en" | "id";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
  toggleLocale: () => {},
});

const STORAGE_KEY = "ndu_locale";

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "id") {
        setLocaleState(saved);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  function setLocale(loc: Locale) {
    setLocaleState(loc);
    try {
      window.localStorage.setItem(STORAGE_KEY, loc);
    } catch {
      // Ignore storage errors
    }
  }

  function toggleLocale() {
    setLocale(locale === "en" ? "id" : "en");
  }

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}

export const COPY = {
  en: {
    nav: {
      about: "About Us",
      services: "Services",
      assurance: "Assurance",
      industries: "Industries",
      articles: "Articles",
      verify: "Verify Cert",
      careers: "Careers",
      admin: "Admin",
      cta: "Request a Survey",
      dispatch: "24/7 Dispatch",
      subtitle: "Inspection · Consulting · Laboratory",
    },
    hero: {
      badge: "Independent Marine & Cargo Surveyor — Indonesia",
      primaryCta: "Request a Survey",
      secondaryCta: "Explore Services",
      dispatchNote: "24-Hour Operational Dispatch",
    },
    impact: {
      i1Label: "Independent Assurance",
      i1Desc: "Objective third-party reporting free from commercial conflict.",
      i2Label: "Rapid Port Dispatch",
      i2Desc: "Immediate surveyor mobilization aligned with vessel ETA.",
      i3Label: "Core TIC Services",
      i3Desc: "Draft, bunker, lashing, steel, tally, consulting & lab testing.",
      i4Label: "Major Port Hubs",
      i4Desc: "Serving key maritime terminals from Sumatra to Papua.",
    },
    about: {
      eyebrow: "About",
      commitment: "Our Motto",
      visionLabel: "Our Vision",
      visionText:
        "To Be The Best Inspection and Laboratory Analysis Service Company, Independent and Professional In Providing Services.",
      missionLabel: "Our Mission",
      missionText:
        "Provide Inspection, Supervision, Verification and Certification Services as well as Accurate Laboratory Analysis Services with Reliable Results in Efficient Time, And Provide Guarantees To Our Clients In The Process Of Commodity Product Business Interaction.",
      p1Title: "Inspection Services",
      p1Text:
        "Independent marine draught, bunker, pre-loading, lashing & towing, steel, engine & hull, tank calibration, and cargo supervision.",
      p2Title: "Technical Consulting",
      p2Text:
        "Claim handling consultancy, cargo damage/loss investigation, quality control, and maritime operational verification standards.",
      p3Title: "Laboratory Analysis",
      p3Text:
        "Accurate sampling and physical-chemical laboratory analysis services conducted with our Authorized Partnership Laboratory.",
    },
    legals: {
      eyebrow: "Corporate Governance & Credentials",
      heading: "Official Legals, Licenses & Accreditations",
      subtitle:
        "Registered as a fully licensed Indonesian independent surveyor entity backed by national and international management recognition.",
      accreditationTitle: "Accreditation & International Recognition",
      certGalleryNote:
        "Official certificate & license document photos will be displayed here once provided.",
    },
    clients: {
      eyebrow: "Proven Commercial Trust",
      heading: "Trusted by Leading Shipping, Energy & Industrial Clients",
      subtitle:
        "Serving domestic and international shipowners, logistics leaders, commodity traders, and industrial groups across Indonesia.",
      partnersTitle: "International Strategic Partnerships",
    },
    activities: {
      eyebrow: "Field Operations Showcase",
      heading: "Our Services Activities Across Indonesian Ports",
      subtitle:
        "Real-world survey & inspection disciplines ready for official field photography integration.",
      photoPending: "Field Photo Ready",
    },
    fullScope: {
      title: "Complete Scope of Inspection & Consulting Services",
      subtitle: "All 13 official service lines covered by PT. Neo Dinamika Usaha",
    },
    services: {
      eyebrow: "Our Solutions",
      heading: "Marine, Cargo & Industrial Survey Services",
      scrollHint: "Scroll to explore services",
      inquireLink: "Inquire This Service",
    },
    protocol: {
      eyebrow: "Assurance Methodology",
      heading: "Structured Protocol for Auditable Survey Certainty",
      subtitle:
        "Every marine inspection and laboratory assignment follows transparent chain-of-custody standards recognized across international shipping and commodity trade.",
      stageOf: "of 04",
      activeBadge: "Active Stage",
      stdBadge: "Standard",
    },
    certificate: {
      eyebrow: "Trade-Grade Authenticity",
      heading: "Verify an Official Survey Certificate",
      subtitle:
        "Overseas buyers, L/C banks, shipowners, and underwriters can instantly confirm the authenticity of certificates issued by PT. Neo Dinamika Usaha.",
      placeholder: "Enter Certificate No. (e.g. NDU-2026-DS-0842)",
      button: "Verify Certificate",
      checking: "Verifying...",
      sampleLabel: "Try sample certificate:",
      notFound: "Certificate number not found in our official registry. Please double-check the code or contact our Operations Desk.",
      verifiedTitle: "Official Certificate Verified",
      revokedTitle: "Certificate Revoked / Inactive",
      fields: {
        number: "Certificate No.",
        service: "Survey Type",
        vessel: "Vessel / Batch",
        commodity: "Commodity",
        port: "Port Location",
        issued: "Issue Date",
      },
    },
    industries: {
      eyebrow: "Industries & Nationwide Reach",
      heading: "Supporting Key Industrial Sectors Across Indonesian Ports",
      deliverables: "Key Sector Deliverables",
      consultLink: "Consult Our Sector Specialist",
      mapHeader: "Interactive Archipelago Dispatch Network",
      mapHint: "Click any port marker to view coverage",
    },
    careers: {
      eyebrow: "Careers & Talent",
      heading: "Join Our Certified Survey & Inspection Team",
      viewAll: "View All Openings",
      apply: "Apply",
      empty: "There are currently no open positions. Please check back later.",
    },
    inquiry: {
      eyebrow: "Rapid Operational Dispatch",
      heading: "Request an Independent Survey or Official Quotation",
      subtitle:
        "Share your vessel schedule, commodity, and target port. Our 24-hour dispatch team coordinates certified surveyor attendance anywhere in Indonesia.",
      waLabel: "WhatsApp 24-Hour Fast Response",
      phoneLabel: "Jakarta Head Office",
      directChannels: "24/7 Direct WhatsApp & Emails",
      formTitle: "Survey Assignment Inquiry",
      formSubtitle:
        "Your inquiry is transmitted directly to our Operations Desk for rapid scheduling.",
      fields: {
        companyName: "Company Name *",
        companyPlaceholder: "PT. Shipping / Commodity Co.",
        contactName: "Contact Person (PIC) *",
        contactPlaceholder: "Full Name",
        email: "Corporate Email *",
        emailPlaceholder: "ops@company.com",
        phone: "Phone / WhatsApp *",
        phonePlaceholder: "+62 812-xxxx-xxxx",
        serviceType: "Service Required *",
        portLocation: "Port / Location *",
        portPlaceholder: "e.g., Tanjung Priok / Cigading / Samarinda",
        vesselName: "Vessel Name (Optional)",
        vesselPlaceholder: "MV / MT / Barge Name",
        estimatedDate: "Estimated Date / ETA",
        message: "Cargo & Scope Details *",
        messagePlaceholder: "Describe commodity, tonnage/quantity, and required attendance...",
      },
      submit: "Submit Survey Request",
      submitting: "Submitting Request...",
      errorFallback: "Unable to submit your survey request. Please check your inputs.",
      networkError: "Network connection interrupted. Please reach our 24/7 WhatsApp.",
    },
    footer: {
      taglineSuffix:
        "Independent inspection, technical consulting, and laboratory analysis across all Indonesian ports.",
      servicesHeading: "Inspection & Consulting",
      companyHeading: "Company",
      officesHeading: "Head Office & Operation Site",
      headOfficeLabel: "Head Office (Jakarta)",
      operationSiteLabel: "Operation Site (Gresik)",
      links: {
        about: "About, Vision & Mission",
        activities: "Field Activities",
        legals: "Legals & Certifications",
        clients: "Clients & Partnerships",
        articles: "Articles & Insights",
        careers: "Careers & Recruitment",
        inquiry: "Request a Survey",
      },
      copyrightSuffix: "All rights reserved.",
      partnershipNote:
        "Partnership with Admiral Testing Services (M) Sdn Bhd & Marine Cargo Bureau Far East",
    },
    careersPage: {
      eyebrow: "Careers & Recruitment Portal",
      headingPrefix: "Build Your Career at",
      subtitle:
        "We welcome high-integrity marine surveyors, cargo inspectors, and laboratory analysts dedicated to accuracy, independence, and operational excellence across Indonesian ports.",
      closedTitle: "Recruitment Portal Temporarily Closed",
      closedSubtitle: "Please contact us for upcoming career opportunities.",
      searchPlaceholder: "Search role, port location, or department...",
      searchLabel: "Search open positions",
      allDepartments: "All Departments",
      noMatchTitle: "No matching openings found",
      noMatchDesc: "Try adjusting your search keywords or selecting another department.",
      experienceLabel: "Experience",
      responsibilities: "Key Responsibilities",
      requirements: "Requirements & Qualifications",
      benefits: "Compensation & Benefits",
      applyPrefix: "Apply for",
      privacyNote:
        "CV files are stored in protected private storage accessible only to authorized HR personnel.",
      fields: {
        fullName: "Full Name *",
        email: "Email Address *",
        phone: "Phone / WhatsApp *",
        currentLocation: "Current Location *",
        locationPlaceholder: "e.g., East Jakarta",
        yearsExperience: "Work Experience (Years) *",
        portfolioUrl: "LinkedIn / Portfolio URL (Optional)",
        uploadCv: "Upload CV (PDF Max. 5 MB)",
        uploadPlaceholder: "Select your PDF CV file...",
        browse: "Browse",
        coverLetter: "Experience Summary / Cover Letter *",
        coverPlaceholder:
          "Describe your marine survey experience, certifications, and deployment readiness...",
      },
      submit: "Submit Application",
      submitting: "Submitting Application...",
      errorFallback: "Unable to submit application. Please review your details.",
      networkError: "Network connection error. Please try again.",
      successPrefix: "Your application for",
      successSuffix: "has been received. Our HR team will review your profile.",
    },
    dispatchWidget: {
      pill: "24/7 Operations",
      online: "Operations Desk Online",
      title: "Need Urgent Port Attendance?",
      subtitle: "Direct line to our marine survey dispatch coordinators.",
      waBtn: "Chat WhatsApp 24/7",
      callBtn: "Call Head Office",
      formBtn: "Open Inquiry Form",
    },
  },
  id: {
    nav: {
      about: "Tentang Kami",
      services: "Layanan",
      assurance: "Protokol",
      industries: "Industri",
      articles: "Artikel",
      verify: "Cek Sertifikat",
      careers: "Karir",
      admin: "Admin",
      cta: "Ajukan Survei",
      dispatch: "Dispatch 24 Jam",
      subtitle: "Inspeksi · Konsultasi · Laboratorium",
    },
    hero: {
      badge: "Surveyor Maritim & Kargo Independen — Indonesia",
      primaryCta: "Ajukan Survei",
      secondaryCta: "Lihat Layanan",
      dispatchNote: "Respons Operasional 24 Jam",
    },
    impact: {
      i1Label: "Independen & Objektif",
      i1Desc: "Laporan pihak ketiga bebas konflik kepentingan untuk ekspor–impor.",
      i2Label: "Mobilisasi Cepat",
      i2Desc: "Kesiapan surveyor langsung mengikuti jadwal sandar (ETA) kapal.",
      i3Label: "Layanan Inti TIC",
      i3Desc: "Draft, bunker, lashing, inspeksi baja, tally, konsultasi & lab.",
      i4Label: "Pelabuhan Utama",
      i4Desc: "Menjangkau pelabuhan komersial utama dari Sumatera hingga Papua.",
    },
    about: {
      eyebrow: "Tentang",
      commitment: "Moto Perusahaan",
      visionLabel: "Visi Kami",
      visionText:
        "Menjadi Perusahaan Jasa Inspeksi dan Analisis Laboratorium Terbaik, Independen, dan Profesional dalam Memberikan Layanan.",
      missionLabel: "Misi Kami",
      missionText:
        "Menyediakan Layanan Inspeksi, Supervisi, Verifikasi, dan Sertifikasi serta Analisis Laboratorium yang Akurat dengan Hasil Andal dalam Waktu Efisien, serta Memberikan Jaminan kepada Klien dalam Proses Interaksi Bisnis Produk Komoditas.",
      p1Title: "Layanan Inspeksi",
      p1Text:
        "Survei independen draught kapal, bunker, pra-muat, lashing & towing, produk baja, engine & hull, kalibrasi tangki, dan supervisi kargo.",
      p2Title: "Konsultasi Teknis",
      p2Text:
        "Konsultasi penanganan klaim, investigasi kerusakan/kehilangan kargo, quality control, serta standar verifikasi operasional maritim.",
      p3Title: "Analisis Laboratorium",
      p3Text:
        "Layanan pengambilan sampel dan analisis laboratorium akurat bekerja sama dengan Authorized Partnership Laboratory kami.",
    },
    legals: {
      eyebrow: "Legalitas & Kredensial Perusahaan",
      heading: "Legalitas Resmi, Perizinan & Akreditasi",
      subtitle:
        "Terdaftar resmi sebagai badan usaha surveyor independen Indonesia yang didukung perizinan lengkap dan pengakuan sistem manajemen.",
      accreditationTitle: "Akreditasi & Pengakuan Internasional",
      certGalleryNote:
        "Slot tampilan dokumen foto sertifikasi & legalitas resmi siap diisi setelah aset foto diterima.",
    },
    clients: {
      eyebrow: "Kepercayaan Klien & Mitra",
      heading: "Dipercaya Perusahaan Pelayaran, Energi & Industri Terkemuka",
      subtitle:
        "Melayani perusahaan pelayaran internasional, logistik global, energi, pertambangan, dan manufaktur di seluruh Indonesia.",
      partnersTitle: "Kemitraan Strategis Internasional",
    },
    activities: {
      eyebrow: "Dokumentasi Aktivitas Lapangan",
      heading: "Aktivitas Layanan Kami di Pelabuhan Indonesia",
      subtitle:
        "10 disiplin operasional lapangan sesuai Company Profile, siap dipasang foto dokumentasi asli.",
      photoPending: "Slot Foto Lapangan",
    },
    fullScope: {
      title: "Ruang Lingkup Lengkap 13 Layanan Inspeksi & Konsultasi",
      subtitle: "Seluruh lini layanan resmi PT. Neo Dinamika Usaha sesuai Company Profile",
    },
    services: {
      eyebrow: "Solusi Layanan",
      heading: "Layanan Survei Maritim, Kargo & Industri",
      scrollHint: "Scroll untuk menelusuri layanan",
      inquireLink: "Tanyakan Layanan Ini",
    },
    protocol: {
      eyebrow: "Metodologi Verifikasi",
      heading: "Protokol Terstruktur untuk Kepastian Laporan Survei",
      subtitle:
        "Setiap penugasan inspeksi dan pengujian laboratorium mengikuti rantai pengawasan transparan yang diakui dalam perdagangan dan pelayaran internasional.",
      stageOf: "dari 04",
      activeBadge: "Tahap Aktif",
      stdBadge: "Standar",
    },
    certificate: {
      eyebrow: "Verifikasi Keaslian Ekspor–Impor",
      heading: "Cek Keaslian Sertifikat Survei Resmi",
      subtitle:
        "Pembeli luar negeri, bank penerbit L/C, pemilik kapal, dan asuransi kargo dapat langsung memastikan keaslian sertifikat terbitan PT. Neo Dinamika Usaha.",
      placeholder: "Masukkan Nomor Sertifikat (contoh: NDU-2026-DS-0842)",
      button: "Verifikasi Sertifikat",
      checking: "Memeriksa...",
      sampleLabel: "Coba nomor contoh:",
      notFound: "Nomor sertifikat tidak ditemukan di registri resmi kami. Periksa kembali nomor atau hubungi Operations Desk kami.",
      verifiedTitle: "Sertifikat Resmi Terverifikasi",
      revokedTitle: "Sertifikat Dicabut / Tidak Aktif",
      fields: {
        number: "No. Sertifikat",
        service: "Jenis Survei",
        vessel: "Kapal / Batch",
        commodity: "Komoditas",
        port: "Lokasi Pelabuhan",
        issued: "Tanggal Terbit",
      },
    },
    industries: {
      eyebrow: "Sektor Industri & Jangkauan",
      heading: "Mendukung Sektor Ekspor–Impor di Pelabuhan Utama Indonesia",
      deliverables: "Layanan Utama Sektor",
      consultLink: "Konsultasi dengan Spesialis Sektor",
      mapHeader: "Peta Jaringan Pelabuhan Interaktif",
      mapHint: "Klik titik pelabuhan untuk melihat layanan & kesiapan",
    },
    careers: {
      eyebrow: "Karir & Rekrutmen",
      heading: "Bergabung dengan Tim Surveyor & Inspektor Tersertifikasi",
      viewAll: "Lihat Semua Lowongan",
      apply: "Lamar",
      empty: "Saat ini belum ada lowongan terbuka. Silakan cek kembali secara berkala.",
    },
    inquiry: {
      eyebrow: "Dispatch Operasional 24 Jam",
      heading: "Ajukan Permintaan Survei atau Penawaran Resmi",
      subtitle:
        "Kirim jadwal kedatangan kapal (ETA), jenis komoditas, dan pelabuhan tujuan. Tim kami siap mengerahkan surveyor tersertifikasi ke seluruh Indonesia.",
      waLabel: "WhatsApp Respons Cepat 24 Jam",
      phoneLabel: "Kantor Pusat Jakarta",
      directChannels: "WhatsApp 24/7 & Email Resmi",
      formTitle: "Formulir Permintaan Penugasan Survei",
      formSubtitle:
        "Permintaan Anda langsung diteruskan ke Operations Desk untuk penjadwalan cepat.",
      fields: {
        companyName: "Nama Perusahaan *",
        companyPlaceholder: "PT. Pelayaran / Komoditas",
        contactName: "Nama Narahubung (PIC) *",
        contactPlaceholder: "Nama Lengkap",
        email: "Email Korporat *",
        emailPlaceholder: "ops@perusahaan.com",
        phone: "Telepon / WhatsApp *",
        phonePlaceholder: "+62 812-xxxx-xxxx",
        serviceType: "Layanan yang Dibutuhkan *",
        portLocation: "Pelabuhan / Lokasi *",
        portPlaceholder: "Contoh: Tanjung Priok / Cigading / Samarinda",
        vesselName: "Nama Kapal (Opsional)",
        vesselPlaceholder: "Nama MV / MT / Tongkang",
        estimatedDate: "Perkiraan Tanggal / ETA",
        message: "Detail Muatan & Ruang Lingkup *",
        messagePlaceholder: "Jelaskan jenis komoditas, tonase/jumlah, dan kebutuhan kehadiran...",
      },
      submit: "Kirim Permintaan Survei",
      submitting: "Mengirim Permintaan...",
      errorFallback: "Gagal mengirim permintaan survei. Mohon periksa isian Anda.",
      networkError: "Terjadi gangguan jaringan. Silakan hubungi WhatsApp 24/7 kami.",
    },
    footer: {
      taglineSuffix:
        "Inspeksi independen, konsultasi teknis, dan analisis laboratorium di seluruh pelabuhan Indonesia.",
      servicesHeading: "Inspeksi & Konsultasi",
      companyHeading: "Perusahaan",
      officesHeading: "Kantor Pusat & Site Operasional",
      headOfficeLabel: "Kantor Pusat (Jakarta)",
      operationSiteLabel: "Site Operasional (Gresik)",
      links: {
        about: "Tentang, Visi & Misi",
        activities: "Aktivitas Lapangan",
        legals: "Legalitas & Sertifikasi",
        clients: "Klien & Kemitraan",
        articles: "Artikel & Informasi",
        careers: "Karir & Rekrutmen",
        inquiry: "Ajukan Survei",
      },
      copyrightSuffix: "Seluruh hak cipta dilindungi.",
      partnershipNote:
        "Bermitra dengan Admiral Testing Services (M) Sdn Bhd & Marine Cargo Bureau Far East",
    },
    careersPage: {
      eyebrow: "Portal Karir & Rekrutmen",
      headingPrefix: "Bangun Karir Anda di",
      subtitle:
        "Kami mengundang surveyor maritim, inspektor kargo, dan analis laboratorium berintegritas tinggi yang berdedikasi pada akurasi, independensi, dan keunggulan operasional di seluruh pelabuhan Indonesia.",
      closedTitle: "Portal Rekrutmen Sedang Ditutup Sementara",
      closedSubtitle: "Silakan hubungi kami untuk informasi kesempatan karier mendatang.",
      searchPlaceholder: "Cari posisi, lokasi pelabuhan, atau departemen...",
      searchLabel: "Cari lowongan kerja",
      allDepartments: "Semua Departemen",
      noMatchTitle: "Tidak ada lowongan yang cocok",
      noMatchDesc: "Coba ubah kata kunci pencarian atau pilih departemen lain.",
      experienceLabel: "Pengalaman",
      responsibilities: "Tanggung Jawab Utama",
      requirements: "Persyaratan & Kualifikasi",
      benefits: "Kompensasi & Fasilitas",
      applyPrefix: "Lamar Posisi",
      privacyNote:
        "Dokumen CV disimpan di penyimpanan privat terproteksi (hanya dapat diakses tim HRD terautentikasi).",
      fields: {
        fullName: "Nama Lengkap *",
        email: "Alamat Email *",
        phone: "No. Telepon / WhatsApp *",
        currentLocation: "Domisili Saat Ini *",
        locationPlaceholder: "Contoh: Jakarta Timur",
        yearsExperience: "Pengalaman Kerja (Tahun) *",
        portfolioUrl: "URL LinkedIn / Portfolio (Opsional)",
        uploadCv: "Unggah CV (PDF Maks. 5 MB)",
        uploadPlaceholder: "Pilih file PDF CV Anda...",
        browse: "Pilih File",
        coverLetter: "Ringkasan Pengalaman / Cover Letter *",
        coverPlaceholder:
          "Ceritakan pengalaman survei maritim, sertifikasi yang dimiliki, dan kesiapan penempatan...",
      },
      submit: "Kirim Lamaran Kerja",
      submitting: "Mengirim Lamaran...",
      errorFallback: "Gagal mengirim lamaran. Mohon periksa data Anda.",
      networkError: "Terjadi kesalahan jaringan. Silakan coba lagi.",
      successPrefix: "Lamaran Anda untuk posisi",
      successSuffix: "berhasil dikirim. Tim HRD akan meninjau profil Anda.",
    },
    dispatchWidget: {
      pill: "Operasional 24/7",
      online: "Operations Desk Aktif",
      title: "Butuh Surveyor Cepat di Pelabuhan?",
      subtitle: "Hubungi langsung koordinator dispatch maritim kami.",
      waBtn: "Chat WhatsApp 24 Jam",
      callBtn: "Telepon Kantor Pusat",
      formBtn: "Buka Form Penawaran",
    },
  },
} as const;
