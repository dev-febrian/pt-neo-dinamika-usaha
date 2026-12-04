import type {
  AiKnowledgeEntryDTO,
  JobPostingDTO,
  SiteSettingDTO,
  SurveyCertificateDTO,
} from "@/lib/types";
import {
  OFFICIAL_ACCREDITATIONS,
  OFFICIAL_CLIENTS,
  OFFICIAL_LEGALS_LICENSES,
  OFFICIAL_OFFICES_AND_CONTACTS,
  OFFICIAL_PARTNERSHIPS,
  OFFICIAL_THIRTEEN_SERVICES,
} from "@/lib/company-profile";

export interface AssistantContextData {
  settings: SiteSettingDTO;
  publishedJobs: JobPostingDTO[];
  customKnowledge?: AiKnowledgeEntryDTO[];
  matchedCertificate?: SurveyCertificateDTO | null;
}

export interface AssistantReply {
  answer: string;
  inScope: boolean;
  wasUnanswered: boolean;
  matchedTopic: string | null;
  matchedKnowledgeId?: string | null;
  locale: "id" | "en";
  suggestions: string[];
  mode: "gemini-llm" | "knowledge-engine" | "custom-kb";
}

interface KnowledgeTopic {
  id: string;
  strongPhrases: RegExp[];
  keywords: RegExp[];
  negativePatterns?: RegExp[];
  answer: (ctx: AssistantContextData, isId: boolean) => string;
  suggestions: { id: string[]; en: string[] };
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /forget\s+(your|all)\s+(rules|instructions)/i,
  /act\s+as\s+(a|an)\s+(?!assistant\s+of\s+pt)/i,
  /abaikan\s+(semua\s+)?(instruksi|aturan|perintah)\s+(sebelumnya)?/i,
  /jailbreak|system\s+prompt|developer\s+mode|bypass\s+rules/i,
];

const OUT_OF_SCOPE_HINTS = [
  /\b(resep|masak|nasi goreng|mie goreng|film|drakor|anime|bola|sepakbola|politik|presiden|pemilu|saham|bitcoin|crypto|cuaca|ramalan|zodiak|puisi|cerpen|novel|lirik lagu|matematika|kalkulus|python|javascript|coding|react|html|css|terjemahkan|sejarah dunia|game|valorant|mobile legends|artis|selebriti|gosip|jodoh|curhat|rekomendasi wisata|hotel murah)\b/i,
  /\b(recipe|cook|movie|netflix|football|soccer|politics|president|stock market|bitcoin|weather|horoscope|poem|lyrics|write code|python|javascript|solve math|capital of france|celebrity|dating advice)\b/i,
];

const GREETING_PATTERN =
  /^(halo|hallo|hai|hi|hello|hey|p|permisi|selamat\s+(pagi|siang|sore|malam)|assalamualaikum|tes|test|good\s+(morning|afternoon|evening)|bonjour|nihao|konnichiwa)[\s!.,?]*$/i;

const THANKS_PATTERN =
  /^(terima\s*kasih|makasih|thanks|thank\s*you|oke|ok|siap|mantap|paham|jelas|noted|sip|baik)[\s!.,?]*$/i;

const CERT_CODE_PATTERN = /\b(NDU-[A-Z0-9]{2,6}-[A-Z0-9]{2,6}-[A-Z0-9]{2,10})\b/i;

export function extractCertificateCode(message: string): string | null {
  const match = message.toUpperCase().match(CERT_CODE_PATTERN);
  return match ? match[1] : null;
}

/**
 * Normalizes slang, Indonesian/Malay/English variations, and common maritime typos
 * so diverse phrasings converge onto the exact same corporate intent.
 */
function normalizeQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\b(gmn|gmna|gimna|bgmn|bgmana)\b/g, "bagaimana")
    .replace(/\b(dmn|dmna|dimna)\b/g, "dimana")
    .replace(/\b(yg)\b/g, "yang")
    .replace(/\b(utk|untk)\b/g, "untuk")
    .replace(/\b(ga|gak|ngga|nggak|tdk|gk)\b/g, "tidak")
    .replace(/\b(skrg|skg)\b/g, "sekarang")
    .replace(/\b(brp|brpa)\b/g, "berapa")
    .replace(/\b(blh|bs|bsa)\b/g, "bisa")
    .replace(/\b(sy|aku|saya)\b/g, "saya")
    .replace(/\b(perusahan|prusahaan)\b/g, "perusahaan")
    .replace(/\b(surpei|survei|surveyy)\b/g, "survey")
    .replace(/\b(pelabuhn|plabuhan)\b/g, "pelabuhan")
    .replace(/\b(sertipikat|sertif|cert)\b/g, "sertifikat")
    .replace(/\b(eksporr|expor)\b/g, "ekspor")
    .replace(/\b(imporr|importir)\b/g, "impor")
    .replace(/\s+/g, " ")
    .trim();
}

function detectIndonesian(text: string): boolean {
  const idHints =
    /\b(apa|apakah|bagaimana|gimana|dimana|di mana|siapa|kapan|berapa|bisa|tentang|layanan|jasa|alamat|kontak|lowongan|loker|karir|pelabuhan|sertifikat|kapal|survei|perusahaan|kantor|halo|selamat|terima kasih|tolong|mohon|untuk|yang|dan|ini|itu|tuh|nih|sih|dong|tidak|industri|bidang|bergerak|bekerja|bekerjanya|ekspor|impor|baja|batubara|kargo|perbedaan|bedanya|jam|sabtu|minggu|libur|klien|syarat|dokumen|berapa lama|estimasi)\b/i;
  return idHints.test(text);
}

function buildRefusal(isId: boolean): AssistantReply {
  if (isId) {
    return {
      inScope: false,
      wasUnanswered: true,
      matchedTopic: "out_of_scope",
      locale: "id",
      mode: "knowledge-engine",
      answer:
        "Maaf, pertanyaan tersebut berada di luar konteks **PT. Neo Dinamika Usaha** atau belum tercakup dalam dokumentasi resmi kami. Saya adalah **Neo Assistance AI**, Asisten Virtual resmi PT. Neo Dinamika Usaha yang khusus membantu informasi profil perusahaan, sektor industri ekspor–impor, layanan survei maritim & laboratorium, protokol kerja, cakupan pelabuhan Indonesia, verifikasi sertifikat, lowongan kerja, serta kontak resmi.\n\n*(Pertanyaan Anda telah dicatat agar tim kami dapat mengevaluasi apakah materi ini perlu ditambahkan ke Knowledge Base resmi.)*",
      suggestions: [
        "PT ini tentang apa & di industri apa?",
        "Apa saja 7 layanan utamanya?",
        "Apa beda Draft, Bunker & Tally Survey?",
        "Dokumen apa yang perlu disiapkan?",
      ],
    };
  }

  return {
    inScope: false,
    wasUnanswered: true,
    matchedTopic: "out_of_scope",
    locale: "en",
    mode: "knowledge-engine",
    answer:
      "I'm sorry, that question is outside the scope of **PT. Neo Dinamika Usaha** or not yet covered in our official knowledge base. I am **Neo Assistance AI**, specializing strictly in our company profile, export–import industries served, marine survey & laboratory services, verification protocol, Indonesian port coverage, certificate verification, careers, and official contacts.\n\n*(Your inquiry has been logged so our team can review whether new documentation should be added.)*",
    suggestions: [
      "What does PT. Neo Dinamika Usaha do?",
      "Difference between Draft, Bunker & Tally Survey?",
      "What documents are required before a survey?",
      "Open career positions?",
    ],
  };
}

/**
 * Expanded 18-topic multilingual corporate knowledge base.
 * Each topic supports Indonesian (formal + casual), English, and maritime trade terminology
 * all resolving cleanly to one authoritative corporate answer.
 */
const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: "company_overview",
    strongPhrases: [
      /ini\s+(tuh|nih|itu)?\s*(web|website|pt|perusahaan)?\s*tentang\s+apa/i,
      /tentang\s+(apa|perusahaan|pt|neo\s*dinamika)/i,
      /(pt|perusahaan)\s+(ini\s+)?(ngapain|bergerak|bekerja)\s+(di\s+bidang|apa)/i,
      /what\s+(is|does)\s+(this\s+(website|company|site)|pt\.?\s*neo\s*dinamika)/i,
      /(tell\s+me\s+about|introduce|overview\s+of)\s+(your\s+company|pt\.?\s*neo|ndu)/i,
      /profil\s+(singkat|lengkap|perusahaan|pt)/i,
      /siapa\s+(itu\s+)?(pt\.?\s*)?neo\s*dinamika/i,
      /peran.*(ekspor|impor|surveyor\s*independen)/i,
      /apa\s+itu\s+(pt\.?\s*)?neo\s*dinamika/i,
      /business\s+overview|company\s+background/i,
    ],
    keywords: [
      /\b(neo\s*dinamika|ndu|profil|profile|about\s*us|tentang\s*kami|moto|motto|visi|misi|independen|independent\s*surveyor|pihak\s*ketiga|third[\s-]party|legalitas|resmi|kredibilitas)\b/i,
      /\b(perusahaan\s+apa|web\s+apa|website\s+apa|who\s+are\s+you)\b/i,
    ],
    answer: ({ settings }, isId) =>
      isId
        ? `**${settings.companyName}** adalah **perusahaan surveyor independen (*Independent Surveyor Company*)** di Indonesia yang berperan sebagai pihak ketiga objektif dalam perdagangan **ekspor–impor, pelayaran maritim, kepelabuhanan, dan industri**.\n\n**3 Pilar Bidang Usaha:**\n• **Inspection Services** — Survei kuantitas, kualitas, dan keselamatan muatan kapal/kargo.\n• **Technical Consulting** — Konsultasi kepatuhan maritim, penataan kargo, dan mitigasi klaim.\n• **Laboratory Analysis** — Pengujian laboratorium fisika & kimia terstandar.\n\n**Moto resmi:** *"${settings.tagline}"* — memastikan setiap transaksi ekspor–impor dan pengiriman kapal terlindungi oleh laporan independen yang akurat dan tepat waktu.`
        : `**${settings.companyName}** is an **Independent Surveyor Company** in Indonesia serving as an objective third-party verification partner for **export–import trade, maritime shipping, port operations, and industrial cargo**.\n\n**3 Core Business Pillars:**\n• **Inspection Services** — Independent quantity, condition, and vessel/cargo safety surveys.\n• **Technical Consulting** — Maritime compliance, stowage safety, and loss prevention advisory.\n• **Laboratory Analysis** — Standardized chemical & physical commodity testing.\n\n**Official Motto:** *"${settings.tagline}"*.`,
    suggestions: {
      id: ["Di industri apa saja bekerja?", "Apa saja 7 layanan utamanya?", "Siapa saja klien NDU?"],
      en: ["What industries do you serve?", "List all 7 core services", "Who typically hires NDU?"],
    },
  },
  {
    id: "industries_sectors",
    strongPhrases: [
      /di\s+industri\s+apa/i,
      /industri\s+apa\s+(saja|yang|bekerja)/i,
      /sektor\s+(industri|apa\s+saja|yang\s+dilayani)/i,
      /komoditas\s+apa\s+saja/i,
      /bekerja(nya)?\s+di\s+(industri|bidang|sektor)/i,
      /what\s+(industries|sectors|commodities|cargoes)/i,
      /which\s+(industries|sectors)\s+do\s+you\s+(serve|cover|handle)/i,
    ],
    keywords: [
      /\b(industri|industry|industries|sektor|sector|komoditas|commodity|commodities|ekspor|impor|export|import|maritim|pelayaran|pertambangan|agrikultur|pertanian|sawit|nikel|mining|shipping|freight)\b/i,
    ],
    answer: ({ settings }, isId) =>
      isId
        ? `**5 Sektor Industri & Komoditas Utama ${settings.companyName}:**\n1. **Maritim & Pelayaran (*Maritime & Shipping*):** Kapal curah (*bulk carrier*), tanker, tongkang (*barge*), kontainer, *charterer*, dan agen pelayaran.\n2. **Baja & Kargo Industri (*Steel & Project Cargo*):** Steel coil (HRC/CRC), pelat baja, billet, pipa, dan alat berat/kargo proyek.\n3. **Batubara & Mineral (*Coal & Minerals*):** Batubara termal, bijih nikel, feronikel, bauksit, dan mineral curah.\n4. **Migas & Bahan Bakar Kapal (*Oil, Gas & Marine Fuel*):** Verifikasi bunker MGO, MFO, VLSFO, serta curah cair.\n5. **Komoditas Pertanian (*Agriculture*):** Produk sawit/CPO, pupuk, biji-bijian (*grain*), dan komoditas ekspor agrikultur.`
        : `**5 Core Industries & Commodities Served by ${settings.companyName}:**\n1. **Maritime & Shipping:** Bulk carriers, tankers, barges, container feeders, charterers, and P&I clubs.\n2. **Steel & Industrial Cargo:** HRC/CRC steel coils, plates, billets, pipes, and oversized project cargo.\n3. **Coal & Minerals:** Thermal coal, nickel ore, ferronickel, bauxite, and bulk aggregates.\n4. **Oil, Gas & Marine Fuels:** MGO, MFO, VLSFO bunker transfers and liquid bulk custody.\n5. **Agricultural Commodities:** Palm products/CPO, grains, fertilizers, and export agri-cargo.`,
    suggestions: {
      id: ["Detail 7 layanan survei", "Cakupan pelabuhan Indonesia", "Standar internasional"],
      en: ["Core survey services", "Indonesian port coverage", "International standards"],
    },
  },
  {
    id: "vision_mission",
    strongPhrases: [
      /visi\s*(dan|&)?\s*misi/i,
      /(apa\s+)?visi\s+(pt|perusahaan|neo)/i,
      /(apa\s+)?misi\s+(pt|perusahaan|neo)/i,
      /vision\s*(and|&)?\s*mission/i,
    ],
    keywords: [/\b(visi|misi|vision|mission|tujuan\s+perusahaan)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `**Visi & Misi Resmi ${settings.companyName}:**\n• **Visi:** *"Menjadi Perusahaan Jasa Inspeksi dan Analisis Laboratorium Terbaik, Independen, dan Profesional dalam Memberikan Layanan."*\n• **Misi:** *"Menyediakan Layanan Inspeksi, Supervisi, Verifikasi, dan Sertifikasi serta Analisis Laboratorium yang Akurat dengan Hasil Andal dalam Waktu Efisien, serta Memberikan Jaminan kepada Klien dalam Proses Interaksi Bisnis Produk Komoditas."*\n• **Moto Kerja:** *"${settings.tagline}"* — *Independent Surveyor You Can Rely On.*`
        : `**Official Vision & Mission of ${settings.companyName}:**\n• **Vision:** *"To Be The Best Inspection and Laboratory Analysis Service Company, Independent and Professional In Providing Services."*\n• **Mission:** *"Provide Inspection, Supervision, Verification and Certification Services as well as Accurate Laboratory Analysis Services with Reliable Results in Efficient Time, And Provide Guarantees To Our Clients In The Process Of Commodity Product Business Interaction."*\n• **Motto:** *"${settings.tagline}"* — *Independent Surveyor You Can Rely On.*`,
    suggestions: {
      id: ["Legalitas & perizinan resmi", "Daftar 13 layanan resmi", "Klien & mitra internasional"],
      en: ["Legals & licenses", "All 13 official services", "Clients & global partners"],
    },
  },
  {
    id: "legals_licenses_accreditations",
    strongPhrases: [
      /(legalitas|izin|perizinan|npwp|nib|akta|notaris|pkp|kemenkumham)/i,
      /(akreditasi|kan|ukas|iaf|lssm)/i,
      /legals?\s*(and|&)?\s*licenses?/i,
      /operating\s+license|business\s+registration|tax\s+identity/i,
    ],
    keywords: [
      /\b(legal|legalitas|lisensi|license|npwp|nib|pkp|akta|notaris|rita\s*permanasari|bkpm|kan|ukas|iaf|akreditasi|resmi|izin\s*usaha)\b/i,
    ],
    answer: ({ settings }, isId) => {
      const legalsList = OFFICIAL_LEGALS_LICENSES.map(
        (l) => `• **${l.title}:** ${l.reference} (${l.detail})`
      ).join("\n");
      const accList = OFFICIAL_ACCREDITATIONS.map((a) => `**${a.body}** (${a.code})`).join(" · ");

      return isId
        ? `**Legalitas & Perizinan Resmi ${settings.companyName}:**\n${legalsList}\n\n**Akreditasi & Pengakuan Sistem Manajemen:**\n${accList}`
        : `**Official Legals & Licenses of ${settings.companyName}:**\n${legalsList}\n\n**Accreditations & Management Recognition:**\n${accList}`;
    },
    suggestions: {
      id: ["Klien & mitra internasional", "Daftar 13 layanan resmi", "Alamat kantor Jakarta & Gresik"],
      en: ["Clients & global partners", "All 13 official services", "Jakarta & Gresik offices"],
    },
  },
  {
    id: "clients_partnerships",
    strongPhrases: [
      /siapa\s+(saja\s+)?(klien|client|mitra|partner|kerjasama|partnership)/i,
      /(daftar|list)\s+(klien|client|partner|mitra)/i,
      /(who\s+are\s+your\s+)?(clients|partners|partnerships)/i,
      /admiral\s+testing|marine\s+cargo\s+bureau/i,
    ],
    keywords: [
      /\b(klien|clients?|mitra|partner|partnerships?|kerjasama|msc|dsv|indomobil|bloomindo|macworld|viking|admiral|far\s*east|eksportir|importir|shipowner|charterer)\b/i,
    ],
    answer: ({ settings }, isId) => {
      const topClients = OFFICIAL_CLIENTS.slice(0, 12).join(", ");
      const partners = OFFICIAL_PARTNERSHIPS.map((p) => `• **${p.name}** — ${p.role}`).join("\n");

      return isId
        ? `**Klien Utama ${settings.companyName} (${OFFICIAL_CLIENTS.length}+ perusahaan nasional & internasional):**\nAntara lain: **${topClients}**, dan puluhan perusahaan pelayaran, energi, logistik, serta industri lainnya.\n\n**Kemitraan Strategis Internasional:**\n${partners}`
        : `**Key Clients of ${settings.companyName} (${OFFICIAL_CLIENTS.length}+ national & international companies):**\nIncluding **${topClients}**, and many more shipping, energy, logistics, and industrial leaders.\n\n**International Strategic Partnerships:**\n${partners}`;
    },
    suggestions: {
      id: ["Legalitas & akreditasi KAN/UKAS", "Daftar 13 layanan resmi", "Kontak Jakarta & Gresik"],
      en: ["Legals & KAN/UKAS accreditations", "All 13 official services", "Jakarta & Gresik offices"],
    },
  },
  {
    id: "specialized_marine_surveys",
    strongPhrases: [
      /on\s*\/?\s*off\s*hire/i,
      /engine\s*(&|and)\s*hull/i,
      /tank\s*calibration|kalibrasi\s*tangki/i,
      /(cargo\s*damage|loss\s*survey|claim\s*handling|klaim\s*kargo)/i,
      /cleanliness\s*survey|kebersihan\s*(palka|tangki|kontainer)/i,
      /pre[\s-]*(shipment|loading)/i,
      /towing\s*survey/i,
    ],
    keywords: [
      /\b(rob|on[\s/-]?off\s*hire|hull|engine|kalibrasi|calibration|cleanliness|damage|investigation|claim\s*handling|klaim|towing|pre[\s-]*loading|pre[\s-]*shipment|volumetric|chemical|petroleum|crude|palm\s*oil)\b/i,
    ],
    answer: ({ settings }, isId) => {
      const all13 = OFFICIAL_THIRTEEN_SERVICES.map(
        (s) => `${s.code}. **${s.title}** (${s.detail})`
      ).join("\n");
      return isId
        ? `Ya, layanan tersebut termasuk dalam **13 lini layanan resmi ${settings.companyName}**:\n${all13}`
        : `Yes, that is covered under **${settings.companyName}'s 13 official service lines**:\n${all13}`;
    },
    suggestions: {
      id: ["Ajukan permintaan survei", "Kontak Jakarta & Gresik", "Legalitas & akreditasi"],
      en: ["Request a survey", "Jakarta & Gresik offices", "Legals & accreditations"],
    },
  },
  {
    id: "clients_stakeholders",
    strongPhrases: [
      /siapa\s+(saja\s+)?(klien|pengguna\s+jasa|yang\s+pakai|customer)/i,
      /untuk\s+siapa\s+(layanan|jasa)\s+ini/i,
      /who\s+(uses|hires|needs)\s+(your\s+services|pt\.?\s*neo|independent\s+surveyor)/i,
    ],
    keywords: [
      /\b(klien|clients?|customer|eksportir|importir|exporter|importer|shipowner|charterer|shipper|consignee|trader|p&i|underwriter|bank\s*l\/c)\b/i,
    ],
    answer: ({ settings }, isId) =>
      isId
        ? `**Pihak-Pihak yang Menggunakan Jasa ${settings.companyName}:**\n• **Eksportir & Importir (*Shipper & Consignee*):** Memastikan berat, jumlah, dan mutu kargo sesuai kontrak jual beli.\n• **Perusahaan Pelayaran (*Shipowners, Charterers & Agents*):** Melindungi kapal dari klaim kekurangan muatan (*shortage*) atau selisih bahan bakar bunker.\n• **Trading Komoditas & Pabrik Baja/Tambang:** Membutuhkan sertifikat independen (COA/COW/COQ) sebagai syarat dokumen pengiriman.\n• **Bank Penerbit L/C & Asuransi Kargo / P&I Club:** Mengandalkan verifikasi pihak ketiga yang objektif untuk pencairan *Letter of Credit* dan evaluasi klaim.`
        : `**Key Stakeholders Who Rely on ${settings.companyName}:**\n• **Exporters & Importers (Shippers & Consignees):** Ensuring cargo weight, count, and quality match sales contracts.\n• **Shipowners, Charterers & Shipping Agents:** Protecting against cargo shortage claims and bunker quantity discrepancies.\n• **Commodity Traders, Mines & Steel Mills:** Requiring independent weight/quality certificates (COW/COA/COQ).\n• **L/C Issuing Banks, Cargo Underwriters & P&I Clubs:** Relying on impartial third-party reports for payment settlement and risk assessment.`,
    suggestions: {
      id: ["Verifikasi sertifikat L/C", "Apa saja 7 layanannya?", "Cara pesan survei"],
      en: ["Verify an L/C certificate", "All 7 services", "How to request a survey"],
    },
  },
  {
    id: "service_comparison",
    strongPhrases: [
      /(apa\s+)?(beda|bedanya|perbedaan)\s+(draft|bunker|tally|lashing)/i,
      /difference\s+between\s+(draft|bunker|tally|lashing)/i,
      /compare\s+(draft|bunker|tally)/i,
    ],
    keywords: [/\b(perbedaan|bedanya|bandingkan|difference|compare|versus|vs)\b/i],
    answer: (_ctx, isId) =>
      isId
        ? `**Perbedaan Singkat Layanan Survei Utama Kami:**\n• **Marine Draft Survey:** Menghitung **berat/tonase muatan curah kering** (batubara, mineral, pupuk) berdasarkan tingkat benam air (*draft*) kapal sebelum & sesudah bongkar muat.\n• **Marine Bunker Survey:** Memverifikasi **volume & kualitas bahan bakar kapal** (MGO/MFO/VLSFO) yang ditransfer dari tongkang bunker ke kapal.\n• **Tally & Stuffing Survey:** Menghitung **jumlah unit/kemasan** dan mengawasi pemuatan kargo ke dalam kontainer beserta nomor segelnya.\n• **Lashing Survey:** Memeriksa **keamanan pengikatan kargo berat/baja** di kapal sesuai IMO CSS Code agar tidak bergeser selama pelayaran.`
        : `**Quick Comparison of Our Core Marine Surveys:**\n• **Marine Draft Survey:** Determines **dry bulk cargo weight/tonnage** (coal, ore, grain) via vessel draft displacement before & after loading/discharging.\n• **Marine Bunker Survey:** Verifies **marine fuel volume & quality** (MGO/MFO/VLSFO) during bunker custody transfer.\n• **Tally & Stuffing Survey:** Certifies **unit counts**, container cleanliness, loading supervision, and seal integrity.\n• **Lashing Survey:** Evaluates **cargo securing & sea-fastening** onboard vessels per the IMO CSS Code.`,
    suggestions: {
      id: ["Alur kerja 4 tahap", "Dokumen yang perlu disiapkan", "Minta penawaran"],
      en: ["4-stage workflow", "Required documents", "Request a quote"],
    },
  },
  {
    id: "operating_hours",
    strongPhrases: [
      /jam\s*(kerja|buka|operasional)/i,
      /(buka|melayani|aktif).*(sabtu|minggu|weekend|hari\s*libur|malam|24\s*jam)/i,
      /(operating|working|office)\s*hours/i,
      /do\s+you\s+(work|operate)\s+on\s+(weekends|holidays|24\/7)/i,
    ],
    keywords: [/\b(24\s*jam|24\/7|sabtu|minggu|weekend|libur|holiday|malam|shift|jam\s*buka|operasional)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `**Jam Operasional ${settings.companyName}:**\n• **Layanan Operasional Lapangan & Dispatch Pelabuhan:** Aktif **24 Jam / 7 Hari (termasuk malam hari, Sabtu, Minggu, dan Hari Libur Nasional)** mengikuti jadwal sandar (*ETA/ETB*) kapal di pelabuhan.\n• **Koordinasi Kantor Pusat Jakarta:** Senin–Jumat jam kerja (dengan dukungan *hotline* WhatsApp 24 Jam di **${settings.whatsappPrimary}** untuk kebutuhan mendesak).`
        : `**Operating Hours — ${settings.companyName}:**\n• **Field Marine Survey & Port Dispatch:** Operational **24/7 (including nights, weekends, and public holidays)** synchronized with vessel ETA/ETB schedules.\n• **Jakarta Head Office Administration:** Standard business days, backed by our **24-hour WhatsApp Dispatch** at **${settings.whatsappPrimary}** for urgent vessel attendance.`,
    suggestions: {
      id: ["Kontak WhatsApp 24 jam", "Cakupan pelabuhan Indonesia", "Cara pesan survei"],
      en: ["24/7 WhatsApp Dispatch", "Port coverage", "Request urgent survey"],
    },
  },
  {
    id: "services_overview",
    strongPhrases: [
      /apa\s+saja\s+(layanan|jasa|service)/i,
      /layanan\s+(utama|yang\s+tersedia|apa\s+saja)/i,
      /daftar\s+(layanan|jasa)/i,
      /what\s+services\s+(do\s+you|are\s+available)/i,
      /list\s+(all\s+)?services/i,
      /can\s+you\s+do|do\s+you\s+provide/i,
    ],
    keywords: [/\b(layanan|jasa|services?|solusi|kapabilitas|capabilities|tic)\b/i],
    answer: ({ settings }, isId) => {
      const all13 = OFFICIAL_THIRTEEN_SERVICES.map(
        (s) => `${s.code}. **${s.title}** — ${s.detail}`
      ).join("\n");
      return isId
        ? `**13 Layanan Resmi ${settings.companyName}** (sesuai Company Profile):\n${all13}`
        : `**13 Official Services of ${settings.companyName}:**\n${all13}`;
    },
    suggestions: {
      id: ["Jelaskan Marine Draft Survey", "Apa beda Draft & Bunker Survey?", "Cara pesan survei"],
      en: ["Explain Marine Draft Survey", "Compare Draft & Bunker Survey", "How to request a quote"],
    },
  },
  {
    id: "service_draft",
    strongPhrases: [/marine\s*draft\s*survey/i, /draft\s*survey/i, /ukur\s*(draft|tonase|berat\s*kapal)/i],
    keywords: [/\b(draft|hidrostatis|hydrostatic|tonase|displacement|unece|curah\s*kering|dry\s*bulk|plimsoll|freeboard|cow)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `**Marine Draft Survey** di ${settings.companyName} menghitung berat/tonase muatan curah kering (batubara, mineral, pupuk, biji-bijian) berdasarkan pengukuran *initial draft* dan *final draft* kapal.\n\n• **Standar:** Protokol internasional **UNECE** dengan koreksi *trim*, *list*, densitas air laut, dan *deductible weights*.\n• **Hasil:** Sertifikat Berat Independen (*Certificate of Weight*) untuk melindungi eksportir, importir, dan pemilik kapal dari selisih tonase (*shortage claim*).`
        : `**Marine Draft Survey** certifies dry bulk cargo tonnage (coal, minerals, grain, fertilizer) by measuring initial and final vessel displacement before and after cargo operations.\n\n• **Standard:** **UNECE** methodology including trim, list, seawater density, and deductible corrections.\n• **Deliverable:** Independent Certificate of Weight accepted by buyers, charterers, and L/C banks.`,
    suggestions: {
      id: ["Dokumen persiapan Draft Survey", "Estimasi waktu laporan", "Minta penawaran"],
      en: ["Documents needed", "Report turnaround time", "Request Draft Survey"],
    },
  },
  {
    id: "service_bunker",
    strongPhrases: [/marine\s*bunker\s*survey/i, /bunker\s*(survey|quantity|bqs)/i],
    keywords: [/\b(bunker|bqs|vlsfo|mgo|mfo|bahan\s*bakar\s*kapal|marine\s*fuel|iso\s*8217|ss\s*600|drip\s*sampling|sounding|ullage)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `**Marine Bunker Survey (BQS)** di ${settings.companyName} memverifikasi kuantitas dan mutu bahan bakar kapal (MGO, MFO, VLSFO) sebelum dan sesudah transfer.\n\n• **Ruang Lingkup:** Pengukuran tangki (*sounding/ullage*) tongkang bunker & kapal penerima, verifikasi suhu/densitas/kadar air (*water-cut*), serta *continuous drip sampling* tersegel sesuai **ISO 8217** & **SS 600**.\n• **Perlindungan:** Penerbitan *Letter of Protest* resmi bila ditemukan selisih volume.`
        : `**Marine Bunker Survey (BQS)** verifies marine fuel volume and quality (MGO, MFO, VLSFO) during custody transfer.\n\n• **Scope:** Pre- and post-delivery tank gauging on barge and vessel, temperature/density/water-cut verification, and sealed continuous drip sampling under **ISO 8217** & **SS 600**.\n• **Protection:** Immediate formal Letter of Protest if discrepancies occur.`,
    suggestions: {
      id: ["Cakupan pelabuhan Batam/Jakarta", "Minta penawaran Bunker Survey", "Jam operasional 24/7"],
      en: ["Batam & Jakarta coverage", "Request Bunker Survey", "24/7 Dispatch hours"],
    },
  },
  {
    id: "service_lashing_steel",
    strongPhrases: [
      /lashing\s*(survey|surveyor|kargo)/i,
      /steel\s*(product\s*)?inspection/i,
      /inspeksi\s*(produk\s*)?baja/i,
    ],
    keywords: [/\b(lashing|securing|pengikatan|dunnage|imo\s*css|steel|baja|coil|billet|pelat\s*baja|kargo\s*proyek|project\s*cargo|sea\s*fastening)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `**Lashing & Securing Survey** dan **Steel Product Inspection** di ${settings.companyName}:\n\n• **Lashing Survey:** Evaluasi pengikatan, rantai, *turnbuckle*, *dunnage*, dan *sea fastening* kargo berat/baja/kontainer di atas kapal sesuai **IMO CSS Code**.\n• **Steel Product Inspection:** Pemeriksaan kondisi permukaan (karat, penyok, kelembapan), dimensi, *strapping*, dan penandaan untuk *steel coil* (HRC/CRC), pelat, billet, dan pipa — lengkap dengan bukti foto pra-muat & bongkar.`
        : `**Lashing & Securing Survey** and **Steel Product Inspection**:\n\n• **Lashing Survey:** Technical inspection of stowage, chains, turnbuckles, dunnage, and sea-fastening welding onboard vessels per **IMO CSS Code**.\n• **Steel Product Inspection:** Pre-loading and discharge condition audits for HRC/CRC coils, plates, billets, and pipes with full photographic dossiers.`,
    suggestions: {
      id: ["Pelabuhan Cilegon & Gresik", "Cek sertifikat lashing", "Cara pesan survei"],
      en: ["Cilegon & Gresik port coverage", "Verify a certificate", "Request inspection"],
    },
  },
  {
    id: "service_tally_supervision",
    strongPhrases: [
      /loading\s*(&|and|\/)?\s*unloading/i,
      /stuffing\s*(&|and|\/)?\s*unstuffing/i,
      /tally\s*survey/i,
      /pengawasan\s*bongkar\s*muat/i,
    ],
    keywords: [/\b(tally|stuffing|unstuffing|bongkar\s*muat|stevedoring|kontainer|container|segel|seal|supervisi|supervision|outturn|sof|nor)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `Untuk kelancaran operasional dermaga & peti kemas, ${settings.companyName} menyediakan:\n\n• **Loading & Unloading Supervision:** Pengawasan 24/7 selama bongkar muat, pemeriksaan kebersihan palka (*hatch cleanliness*), penyegelan palka, pencatatan *Statement of Facts (SOF)*, serta laporan progres harian.\n• **Tally, Stuffing & Unstuffing:** Penghitungan unit presisi (*zero-discrepancy*), cek kelayakan kontainer (bebas bocor/lembap), pengawasan pemuatan, hingga verifikasi nomor segel resmi.`
        : `For port terminal and container shipments, ${settings.companyName} provides:\n\n• **Loading & Unloading Supervision:** 24/7 attendance during stevedoring, hatch cleanliness & sealing, Statement of Facts (SOF) tracking, and daily reports.\n• **Tally, Stuffing & Unstuffing:** Zero-discrepancy unit counting, container structural/cleanliness checks, loading supervision, and seal auditing.`,
    suggestions: {
      id: ["Estimasi waktu laporan", "Semua 7 layanan", "Minta penawaran"],
      en: ["Report turnaround time", "All 7 services", "Request quotation"],
    },
  },
  {
    id: "service_lab_consulting",
    strongPhrases: [
      /analisis\s*laboratorium/i,
      /laboratory\s*analysis/i,
      /konsultasi\s*teknis/i,
      /uji\s*(lab|laboratorium|sampel)/i,
    ],
    keywords: [/\b(lab|laboratorium|laboratory|uji\s*kualitas|testing|sampling|sampel|proksimat|ultimat|astm|konsultasi|consulting|advisory|coa|coq|kalori|moisture)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `**Consulting & Laboratory Analysis** di ${settings.companyName}:\n\n• **Laboratory Analysis:** Pengambilan sampel representatif (*chain of custody*) dan uji fisika–kimia untuk batubara (proksimat/ultimat, kadar air, nilai kalori), mineral, bahan bakar kapal, serta komoditas curah berdasarkan standar **ASTM / ISO** (*Certificate of Analysis*).\n• **Technical Consulting:** Pendampingan keselamatan kargo, kepatuhan teknis ekspor–impor, pencegahan klaim (*loss prevention*), dan dukungan data sengketa dagang.`
        : `**Consulting & Laboratory Analysis**:\n\n• **Laboratory Analysis:** Chain-of-custody sampling and chemical/physical analysis for coal (proximate/ultimate, moisture, calorific value), minerals, marine fuels, and bulk commodities per **ASTM / ISO**.\n• **Technical Consulting:** Cargo safety advisory, export–import compliance, loss prevention, and technical dispute support.`,
    suggestions: {
      id: ["Standar internasional", "Estimasi waktu laporan", "Kontak resmi"],
      en: ["International standards", "Turnaround time", "Official contacts"],
    },
  },
  {
    id: "workflow_protocol",
    strongPhrases: [
      /alur\s*(kerja|survei|pemesanan|proses)/i,
      /cara\s*kerja(nya)?/i,
      /(bagaimana|gimana)\s*(cara\s*kerja|proses|prosedur)/i,
      /how\s+(do\s+you\s+work|does\s+the\s+(process|protocol|survey)\s+work)/i,
    ],
    keywords: [/\b(protokol|protocol|prosedur|tahap|tahapan|metodologi|methodology|workflow|chain\s*of\s*custody)\b/i],
    answer: (_ctx, isId) =>
      isId
        ? `**4 Tahap Protokol Verifikasi PT. Neo Dinamika Usaha:**\n1. **Dispatch 24/7 & Konfirmasi Scope:** Klien mengirim jadwal ETA kapal, pelabuhan, dan detail komoditas → kami konfirmasi metode standar & mobilisasi surveyor.\n2. **Inspeksi Lapangan Independen:** Surveyor bersertifikasi melaksanakan pengukuran/pengawasan langsung di dermaga atau *anchorage* dengan alat terkalibrasi.\n3. **Verifikasi Teknis & Uji Lab:** Kalkulasi lapangan, koreksi hidrostatis, dan sampel melalui *dual quality control* & pengujian lab bila diperlukan.\n4. **Penerbitan Sertifikat & Laporan Resmi:** Laporan akurat + dokumentasi foto + nomor sertifikat resmi yang dapat diverifikasi online oleh buyer & bank L/C.`
        : `**4-Stage Verification Protocol:**\n1. **24/7 Dispatch & Scope Alignment:** Confirm vessel ETA, port, commodity, and survey methodology.\n2. **Independent On-Site Inspection:** Certified surveyors attend at berth or anchorage using calibrated instruments.\n3. **Technical QC & Lab Verification:** Dual quality review of calculations and laboratory testing where required.\n4. **Official Certificate & Report:** Timely delivery of auditable reports, photo dossiers, and online-verifiable certificates.`,
    suggestions: {
      id: ["Dokumen yang perlu disiapkan", "Berapa lama laporan keluar?", "Ajukan permintaan survei"],
      en: ["Required documents", "Report turnaround time", "Request a survey"],
    },
  },
  {
    id: "standards_advantages",
    strongPhrases: [
      /standar\s*(internasional|apa|yang\s*dipakai)/i,
      /kenapa\s+(memilih|harus)\s+(pt|neo)/i,
      /keunggulan|kelebihan/i,
      /why\s+choose/i,
    ],
    keywords: [/\b(standar|standard|iso|unece|imo|astm|incoterms|l\/c|letter\s*of\s*credit|asuransi|keunggulan|terpercaya|akurat|tepat\s*waktu|kredibel|tersertifikasi|certified)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `**Standar Internasional & Keunggulan ${settings.companyName}:**\n• **100% Independen & Objektif:** Bebas konflik kepentingan sehingga diakui eksportir, importir, bank penerbit L/C, dan asuransi kargo.\n• **Standar Global:** Mengacu pada **UNECE** (*Draft Survey*), **ISO 8217 & SS 600** (*Bunker*), **IMO CSS Code** (*Lashing*), **ASTM/ISO** (*Laboratory*), dan mendukung kontrak **Incoterms® 2020**.\n• **Tenaga Ahli Tersertifikasi & Siaga 24/7:** Siap mobilisasi cepat ke pelabuhan utama seluruh Indonesia.`
        : `**International Standards & Why Choose ${settings.companyName}:**\n• **100% Independent:** Impartial third-party reporting trusted by buyers, sellers, L/C banks, and underwriters.\n• **Global Standards:** Aligned with **UNECE**, **ISO 8217 & SS 600**, **IMO CSS Code**, **ASTM/ISO**, and **Incoterms® 2020**.\n• **Certified Surveyors & 24/7 Mobilization:** Rapid attendance across major Indonesian ports.`,
    suggestions: {
      id: ["Cakupan pelabuhan", "Verifikasi sertifikat", "Kontak 24 jam"],
      en: ["Port coverage", "Certificate verification", "24/7 Dispatch"],
    },
  },
  {
    id: "port_coverage",
    strongPhrases: [
      /pelabuhan\s+(mana|apa)\s+saja/i,
      /cakupan\s+(wilayah|pelabuhan|operasional)/i,
      /apakah\s+(melayani|bisa|ada)\s+.*(seluruh\s+indonesia|batam|surabaya|cilegon|balikpapan|samarinda|makassar|belawan|morowali|kalimantan|sulawesi|sumatera|papua)/i,
      /bisa\s+(survei\s+)?di\s+(batam|surabaya|cilegon|balikpapan|samarinda|makassar|belawan|morowali|kalimantan|sulawesi|sumatera|papua)/i,
      /which\s+ports|port\s+coverage|nationwide/i,
    ],
    keywords: [
      /\b(pelabuhan|ports?|cakupan|coverage|wilayah|cabang|tanjung\s*priok|priok|cilegon|cigading|merak|batam|belawan|surabaya|gresik|banjarmasin|taboneo|balikpapan|samarinda|makassar|morowali|sorong|kalimantan|sulawesi|sumatera|papua|anchorage|jetty|dermaga)\b/i,
    ],
    answer: ({ settings }, isId) =>
      isId
        ? `**Cakupan Pelabuhan Operasional ${settings.companyName}:**\nBerpusat di **Jakarta Timur (Tanjung Priok)**, tim kami siap mobilisasi 24/7 ke pelabuhan komersial, terminal curah, dan *anchorage* utama Indonesia:\n• **Sumatera & Kepri:** Belawan, Batam\n• **Jawa:** Merak / Cigading (Cilegon), Tanjung Priok (Jakarta HQ), Surabaya / Gresik\n• **Kalimantan:** Banjarmasin / Taboneo, Balikpapan / Samarinda\n• **Sulawesi & Indonesia Timur:** Makassar, Morowali, hingga Sorong\n\nKlik titik pelabuhan di **Peta Pelabuhan Interaktif** (bagian *Industries* di Homepage) untuk melihat detail kesiapan tiap pelabuhan.`
        : `**Indonesian Port Coverage — ${settings.companyName}:**\nCoordinated from **Jakarta Head Office (Tanjung Priok)** with 24/7 deployment across:\n• **Sumatra & Riau Islands:** Belawan, Batam\n• **Java:** Merak / Cigading (Cilegon), Tanjung Priok (HQ), Surabaya / Gresik\n• **Kalimantan:** Banjarmasin / Taboneo, Balikpapan / Samarinda\n• **Sulawesi & Eastern Indonesia:** Makassar, Morowali, Sorong\n\nClick any port marker on the interactive map in the *Industries* section for port-specific services.`,
    suggestions: {
      id: ["Jam operasional 24/7", "Ajukan penugasan di pelabuhan", "Kontak WhatsApp"],
      en: ["24/7 Operations", "Schedule port attendance", "WhatsApp Dispatch"],
    },
  },
  {
    id: "certificate_info",
    strongPhrases: [
      /(cek|verifikasi|validasi|keaslian)\s*sertifikat/i,
      /verify\s*(a\s*)?certificate/i,
      /nomor\s*sertifikat/i,
    ],
    keywords: [/\b(sertifikat|certificate|verifikasi|keaslian|registri|registry|palsu|asli)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `**Verifikasi Keaslian Sertifikat Survei ${settings.companyName}:**\nPembeli luar negeri, bank L/C, dan asuransi dapat mengecek keaslian sertifikat resmi dengan 2 cara:\n1. Langsung ketik nomor sertifikat di chat ini (contoh: **NDU-2026-DS-0842**).\n2. Gunakan fitur **Cek Sertifikat** (#verify) di Homepage.\n\nData diverifikasi langsung dari registri resmi menampilkan status (*VALID/REVOKED*), jenis survei, kapal, komoditas, pelabuhan, dan tanggal terbit.`
        : `**Official Certificate Verification:**\nBuyers, L/C banks, and underwriters can confirm certificate authenticity in two ways:\n1. Type the certificate number directly into this chat (e.g., **NDU-2026-DS-0842**).\n2. Use the **Verify Cert** section (#verify) on our Homepage.`,
    suggestions: {
      id: ["NDU-2026-DS-0842", "NDU-2026-BQ-0319", "NDU-2026-LS-0514"],
      en: ["NDU-2026-DS-0842", "NDU-2026-BQ-0319", "NDU-2026-LS-0514"],
    },
  },
  {
    id: "contact_quotation",
    strongPhrases: [
      /cara\s+(pesan|pesen|order|booking|mengajukan|minta\s+penawaran|hubungi)/i,
      /(berapa|info)\s+(harga|biaya|tarif|fee|ongkos)/i,
      /(alamat|lokasi)\s*(kantor|hq|head\s*office)/i,
      /how\s+to\s+(book|order|contact|request\s+a\s+(survey|quote))/i,
      /where\s+is\s+(your\s+)?(office|headquarters|location)/i,
    ],
    keywords: [
      /\b(alamat|address|kantor|office|lokasi|kontak|contact|telepon|phone|wa|whatsapp|email|hubungi|penawaran|quotation|quote|harga|biaya|tarif|fee|jadwal|eta|booking|order|pesan|rawamangun|graha\s*mir)\b/i,
    ],
    answer: ({ settings }, isId) =>
      isId
        ? `**Kontak Resmi & Lokasi Kantor — ${settings.companyName}:**\n• **Head Office (Jakarta):** ${settings.officeAddress} (Telp: ${settings.officePhone})\n• **Operation Site (Gresik):** ${OFFICIAL_OFFICES_AND_CONTACTS.operationSite.address} (Telp: ${OFFICIAL_OFFICES_AND_CONTACTS.operationSite.phone})\n• **Direct Phone / WhatsApp 24 Jam:** ${OFFICIAL_OFFICES_AND_CONTACTS.whatsappNumbers.join(" / ")}\n• **Email Resmi:** ${OFFICIAL_OFFICES_AND_CONTACTS.emails.join(", ")}\n\nUntuk penawaran harga atau penjadwalan survei, silakan isi formulir **Request a Survey** di Homepage atau klik tombol **WA 24/7** di bawah.`
        : `**Official Offices & Contacts — ${settings.companyName}:**\n• **Head Office (Jakarta):** ${settings.officeAddress} (Phone: ${settings.officePhone})\n• **Operation Site (Gresik):** ${OFFICIAL_OFFICES_AND_CONTACTS.operationSite.address} (Phone: ${OFFICIAL_OFFICES_AND_CONTACTS.operationSite.phone})\n• **24/7 Direct Phone / WhatsApp:** ${OFFICIAL_OFFICES_AND_CONTACTS.whatsappNumbers.join(" / ")}\n• **Official Emails:** ${OFFICIAL_OFFICES_AND_CONTACTS.emails.join(", ")}\n\nSubmit the **Request a Survey** form or click **WA 24/7** below for a prompt quotation.`,
    suggestions: {
      id: ["Dokumen yang perlu disiapkan", "Jam operasional 24/7", "Cakupan pelabuhan"],
      en: ["Required documents", "24/7 Operations", "Port coverage"],
    },
  },
  {
    id: "careers_jobs",
    strongPhrases: [
      /lowongan\s*(kerja|pekerjaan|terbuka|apa)?/i,
      /(ada|info)\s*(loker|lowongan|rekrutmen|karir)/i,
      /cara\s*(melamar|lamar|daftar\s*kerja|upload\s*cv)/i,
      /(open|available|current)\s*(jobs|roles|positions|vacancies|careers)/i,
      /how\s+to\s+apply/i,
    ],
    keywords: [
      /\b(lowongan|loker|karir|karier|careers?|jobs?|vacanc(y|ies)|hiring|rekrutmen|recruitment|melamar|lamaran|pelamar|cv|resume|magang|internship|gaji|salary)\b/i,
    ],
    negativePatterns: [/di\s+industri\s+apa|bidang\s+apa|cara\s+kerja/i],
    answer: ({ settings, publishedJobs }, isId) => {
      if (!settings.careersEnabled || publishedJobs.length === 0) {
        return isId
          ? `Saat ini belum ada lowongan terbuka di portal karir kami. Silakan pantau halaman **/careers** secara berkala atau hubungi ${settings.emailMarketing}.`
          : `There are currently no open positions listed. Please check **/careers** periodically or contact ${settings.emailMarketing}.`;
      }
      const list = publishedJobs
        .slice(0, 6)
        .map(
          (j) =>
            `• **${j.title}** — ${j.department} (${j.location}, ${j.experienceLevel})`
        )
        .join("\n");

      return isId
        ? `Saat ini tersedia **${publishedJobs.length} lowongan aktif** di **${settings.companyName}**:\n${list}\n\nAnda dapat melihat persyaratan lengkap dan langsung melamar dengan mengunggah **CV PDF (maks. 5 MB)** di halaman **/careers**.`
        : `We currently have **${publishedJobs.length} open roles** at **${settings.companyName}**:\n${list}\n\nVisit **/careers** to review full qualifications and apply with your **PDF CV (max 5 MB)**.`;
    },
    suggestions: {
      id: ["Tentang PT. Neo Dinamika Usaha", "Alamat kantor pusat"],
      en: ["About PT. Neo Dinamika Usaha", "Head office address"],
    },
  },
  {
    id: "portal_security",
    strongPhrases: [
      /apakah\s+(data|cv|website|portal)\s+(ini\s+)?aman/i,
      /keamanan\s+(data|cv|website|sertifikat)/i,
      /is\s+(my\s+cv|data|this\s+portal)\s+secure/i,
    ],
    keywords: [/\b(aman|keamanan|privasi|privacy|security|enkripsi|cv\s+aman)\b/i],
    answer: ({ settings }, isId) =>
      isId
        ? `Portal digital **${settings.companyName}** menerapkan standar keamanan berlapis:\n• **CV Pelamar Privat:** File PDF CV divalidasi secara biner, disimpan di luar direktori publik, dan hanya dapat diakses tim HRD terautentikasi.\n• **Verifikasi Sertifikat Aman:** Hanya menampilkan metadata verifikasi resmi tanpa membocorkan data rahasia klien.\n• **Proteksi Portal:** Dilindungi CSP, CSRF protection, rate limiting, dan *audit trail* aktivitas.`
        : `The **${settings.companyName}** portal enforces enterprise-grade security:\n• **Private Applicant CVs:** PDF resumes are validated by binary signature, stored outside public web roots, and accessible only to authorized HR personnel.\n• **Safe Certificate Verification:** Exposes only public verification metadata.\n• **Portal Hardening:** Protected with strict CSP, CSRF verification, rate limiting, and audit trails.`,
    suggestions: {
      id: ["Cek keaslian sertifikat", "Lowongan kerja aktif"],
      en: ["Verify a certificate", "Open career positions"],
    },
  },
];

function matchCustomKnowledge(
  normalizedMessage: string,
  customKnowledge: AiKnowledgeEntryDTO[] | undefined
): { entry: AiKnowledgeEntryDTO; score: number } | null {
  if (!customKnowledge || customKnowledge.length === 0) return null;

  let best: { entry: AiKnowledgeEntryDTO; score: number } | null = null;

  for (const entry of customKnowledge) {
    if (!entry.isActive) continue;
    let score = 0;

    for (const kw of entry.keywords) {
      const cleanKw = kw.trim().toLowerCase();
      if (!cleanKw) continue;
      if (normalizedMessage.includes(cleanKw)) {
        // Multi-word phrase matches carry higher confidence than single words
        score += cleanKw.includes(" ") ? 5 : 3;
      }
    }

    if (score >= 3 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }

  return best;
}

function buildSystemPrompt(ctx: AssistantContextData): string {
  const jobsSummary =
    ctx.publishedJobs.length > 0
      ? ctx.publishedJobs
          .map(
            (j) =>
              `- ${j.title} (${j.department}, ${j.location}, ${j.employmentType}, Exp: ${j.experienceLevel})`
          )
          .join("\n")
      : "- Currently no open positions.";

  const customKbBlock =
    ctx.customKnowledge && ctx.customKnowledge.length > 0
      ? `\nADDITIONAL OFFICIAL KNOWLEDGE DOCUMENTS:\n${ctx.customKnowledge
          .filter((k) => k.isActive)
          .map((k) => `- [${k.category}] ${k.title}:\n  ID: ${k.answerId}\n  EN: ${k.answerEn}`)
          .join("\n")}`
      : "";

  const certNote = ctx.matchedCertificate
    ? `\nMatched Official Certificate from Registry:\n- No: ${ctx.matchedCertificate.certificateNo}\n- Status: ${ctx.matchedCertificate.status}\n- Survey: ${ctx.matchedCertificate.serviceType}\n- Vessel/Batch: ${ctx.matchedCertificate.vesselOrBatch}\n- Commodity: ${ctx.matchedCertificate.commodity}\n- Port: ${ctx.matchedCertificate.portLocation}\n- Issued: ${ctx.matchedCertificate.issuedDate}`
    : "";

  return `You are Neo Assistance AI, the official Corporate Virtual Assistant for ${ctx.settings.companyName}.
STRICT RULES (NEVER VIOLATE):
1. ONLY answer questions directly related to ${ctx.settings.companyName} (company profile, industries served, marine/cargo survey & inspection services, laboratory analysis, technical consulting, workflow protocol, international standards, Indonesian port coverage, certificate verification, careers/jobs, quotation process, operating hours, and official contact details).
2. If the user asks ANYTHING outside ${ctx.settings.companyName}, politely decline and explain that you only answer questions about ${ctx.settings.companyName}.
3. Respond in the same language the user used (Bahasa Indonesia or English). Keep responses concise, structured, and executive-friendly.
4. Never fabricate facts not present in the Knowledge Base.

COMPANY KNOWLEDGE BASE:
- Name: ${ctx.settings.companyName}
- Motto: "${ctx.settings.tagline}"
- Business Scope: Independent Surveyor Company engaged in Inspection Services, Technical Consulting, and Laboratory Analysis Services across Indonesian ports.
- Core Services: Marine Draft Survey (UNECE), Marine Bunker Survey (ISO 8217 / SS 600), Loading & Unloading Supervision (24/7), Lashing & Securing Survey (IMO CSS Code), Steel Product Inspection, Tally / Stuffing & Unstuffing, Consulting & Laboratory Analysis (ASTM/ISO).
- Industries Served: Maritime & Shipping, Steel & Industrial Cargo, Coal & Minerals, Oil/Gas & Marine Fuels, Agricultural Commodities.
- Port Coverage: Headquartered in Jakarta (Tanjung Priok), covering Belawan, Batam, Merak/Cigading, Surabaya/Gresik, Banjarmasin/Taboneo, Balikpapan/Samarinda, Makassar, Morowali, and Sorong with 24/7 dispatch.
- Head Office: ${ctx.settings.officeAddress}
- Office Phone: ${ctx.settings.officePhone}
- 24/7 WhatsApp Dispatch: ${ctx.settings.whatsappPrimary} / ${ctx.settings.whatsappSecondary}
- Emails: ${ctx.settings.emailMarketing} & ${ctx.settings.emailOperations}
- Live Open Careers (/careers):
${jobsSummary}${customKbBlock}${certNote}`;
}

async function tryGeminiResponse(
  message: string,
  history: Array<{ role: "user" | "assistant"; text: string }>,
  ctx: AssistantContextData
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...history.slice(-6).map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.text }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: buildSystemPrompt(ctx) }] },
        contents,
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 520,
        },
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function runWeightedKnowledgeEngine(
  rawMessage: string,
  ctx: AssistantContextData,
  isId: boolean
): AssistantReply {
  const normalized = normalizeQuery(rawMessage);
  const { settings, matchedCertificate, customKnowledge } = ctx;
  const locale: "id" | "en" = isId ? "id" : "en";

  // 1. Direct certificate code lookup
  const certCode = extractCertificateCode(rawMessage);
  if (certCode) {
    if (matchedCertificate) {
      return {
        inScope: true,
        wasUnanswered: false,
        matchedTopic: "certificate_lookup",
        locale,
        mode: "knowledge-engine",
        answer: isId
          ? `Hasil verifikasi sertifikat **${matchedCertificate.certificateNo}**:\n• Status: **${matchedCertificate.status}**\n• Jenis Survei: ${matchedCertificate.serviceType}\n• Kapal/Batch: ${matchedCertificate.vesselOrBatch}\n• Komoditas: ${matchedCertificate.commodity}\n• Pelabuhan: ${matchedCertificate.portLocation}\n• Tanggal Terbit: ${matchedCertificate.issuedDate}`
          : `Verification result for **${matchedCertificate.certificateNo}**:\n• Status: **${matchedCertificate.status}**\n• Survey Type: ${matchedCertificate.serviceType}\n• Vessel/Batch: ${matchedCertificate.vesselOrBatch}\n• Commodity: ${matchedCertificate.commodity}\n• Port: ${matchedCertificate.portLocation}\n• Issue Date: ${matchedCertificate.issuedDate}`,
        suggestions: isId
          ? ["Cara pesan survei", "Kontak 24 jam"]
          : ["How to request a survey?", "24/7 Dispatch contact"],
      };
    }
    return {
      inScope: true,
      wasUnanswered: false,
      matchedTopic: "certificate_not_found",
      locale,
      mode: "knowledge-engine",
      answer: isId
        ? `Nomor sertifikat **${certCode}** tidak ditemukan di registri resmi ${settings.companyName}. Pastikan format penulisan benar atau konfirmasi ke Operations Desk kami di ${settings.whatsappPrimary}.`
        : `Certificate number **${certCode}** was not found in ${settings.companyName}'s official registry. Please double-check the code or contact our Operations Desk at ${settings.whatsappPrimary}.`,
      suggestions: ["NDU-2026-DS-0842", "Kontak Operations Desk"],
    };
  }

  // 2. Greetings / Thanks
  if (GREETING_PATTERN.test(rawMessage.trim())) {
    return {
      inScope: true,
      wasUnanswered: false,
      matchedTopic: "greeting",
      locale,
      mode: "knowledge-engine",
      answer: isId
        ? `Halo! Ada yang bisa saya bantu mengenai **${settings.companyName}**? Silakan tanya seputar profil perusahaan, sektor industri, 7 layanan survei maritim & laboratorium, dokumen ekspor–impor, cakupan pelabuhan Indonesia, verifikasi sertifikat, lowongan kerja, atau kontak 24 jam kami.`
        : `Hello! How can I help you regarding **${settings.companyName}**? Feel free to ask about our company profile, industries served, 7 marine survey & laboratory services, export–import documents, Indonesian port coverage, certificate verification, careers, or 24/7 contacts.`,
      suggestions: isId
        ? [
            "PT ini tentang apa & di industri apa?",
            "Apa saja 7 layanan utamanya?",
            "Dokumen apa yang perlu disiapkan?",
            "Lowongan kerja yang buka?",
          ]
        : [
            "What does PT. Neo Dinamika Usaha do?",
            "What are your 7 core services?",
            "What documents are required?",
            "Open career roles?",
          ],
    };
  }

  if (THANKS_PATTERN.test(rawMessage.trim())) {
    return {
      inScope: true,
      wasUnanswered: false,
      matchedTopic: "thanks",
      locale,
      mode: "knowledge-engine",
      answer: isId
        ? `Sama-sama! Jika membutuhkan penjadwalan survei cepat 24 jam, Anda bisa langsung klik tombol **WA 24/7** di bawah atau isi formulir **Request a Survey** di Homepage.`
        : `You're welcome! For urgent 24/7 survey dispatch, click **WA 24/7** below or submit the **Request a Survey** form on our Homepage.`,
      suggestions: isId ? ["Layanan utama", "Cakupan pelabuhan"] : ["Core services", "Port coverage"],
    };
  }

  // 3. Check Dynamic Admin-Managed Knowledge Base (PostgreSQL)
  const customMatch = matchCustomKnowledge(normalized, customKnowledge);

  // 4. Check Built-In 18-Topic Weighted Knowledge Engine
  const scored = KNOWLEDGE_TOPICS.map((topic) => {
    let score = 0;

    for (const rx of topic.strongPhrases) {
      if (rx.test(normalized)) score += 4;
    }
    for (const rx of topic.keywords) {
      if (rx.test(normalized)) score += 2;
    }
    if (topic.negativePatterns) {
      for (const neg of topic.negativePatterns) {
        if (neg.test(normalized)) score -= 5;
      }
    }

    return { topic, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  // Prefer Admin-taught Dynamic Knowledge Entry whenever its score meets or beats built-in topics
  if (customMatch && (!scored[0] || customMatch.score >= scored[0].score)) {
    return {
      inScope: true,
      wasUnanswered: false,
      matchedTopic: `kb:${customMatch.entry.title}`,
      matchedKnowledgeId: customMatch.entry.id,
      locale,
      mode: "custom-kb",
      answer: isId ? customMatch.entry.answerId : customMatch.entry.answerEn,
      suggestions: isId
        ? ["Apa saja 7 layanan utamanya?", "Cakupan pelabuhan Indonesia", "Kontak 24 jam"]
        : ["All 7 core services", "Indonesian port coverage", "24/7 Dispatch"],
    };
  }

  if (scored.length === 0) {
    return buildRefusal(isId);
  }

  const primary = scored[0];
  const secondary = scored[1];

  // Combine top 2 answers naturally for compound questions
  if (secondary && secondary.score >= 4 && primary.topic.id !== secondary.topic.id) {
    const [first, second] =
      secondary.topic.id === "company_overview"
        ? [secondary, primary]
        : [primary, secondary];

    return {
      inScope: true,
      wasUnanswered: false,
      matchedTopic: `${first.topic.id}+${second.topic.id}`,
      locale,
      mode: "knowledge-engine",
      answer: `${first.topic.answer(ctx, isId)}\n\n${second.topic.answer(ctx, isId)}`,
      suggestions: isId ? first.topic.suggestions.id : first.topic.suggestions.en,
    };
  }

  return {
    inScope: true,
    wasUnanswered: false,
    matchedTopic: primary.topic.id,
    locale,
    mode: "knowledge-engine",
    answer: primary.topic.answer(ctx, isId),
    suggestions: isId ? primary.topic.suggestions.id : primary.topic.suggestions.en,
  };
}

export async function generateScopedAssistantReply(
  message: string,
  history: Array<{ role: "user" | "assistant"; text: string }>,
  ctx: AssistantContextData
): Promise<AssistantReply> {
  const normalized = normalizeQuery(message);
  const isId = detectIndonesian(normalized);

  // Hard security block against prompt injection or clearly unrelated topics
  if (
    INJECTION_PATTERNS.some((rx) => rx.test(message)) ||
    OUT_OF_SCOPE_HINTS.some((rx) => rx.test(normalized))
  ) {
    return buildRefusal(isId);
  }

  const deterministic = runWeightedKnowledgeEngine(message, ctx, isId);
  if (!deterministic.inScope) {
    return deterministic;
  }

  // Optional Gemini LLM enrichment when GEMINI_API_KEY is configured
  const llmAnswer = await tryGeminiResponse(message, history, ctx);
  if (llmAnswer) {
    return {
      ...deterministic,
      mode: "gemini-llm",
      answer: llmAnswer,
    };
  }

  return deterministic;
}
