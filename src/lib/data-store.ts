import crypto from "crypto";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/security/password";
import type {
  AdminRole,
  AiChatLogDTO,
  AiKnowledgeEntryDTO,
  ApplicationStatus,
  AuditLogDTO,
  CertificateStatus,
  EmploymentType,
  InquiryStatus,
  JobApplicationDTO,
  JobPostingDTO,
  JobStatus,
  SiteSettingDTO,
  SurveyCertificateDTO,
  SurveyInquiryDTO,
} from "@/lib/types";

interface InternalAdminRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
}

interface InternalSessionRecord {
  id: string;
  tokenHash: string;
  userId: string;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

interface DevFallbackState {
  admins: InternalAdminRecord[];
  sessions: InternalSessionRecord[];
  settings: SiteSettingDTO;
  jobs: JobPostingDTO[];
  applications: JobApplicationDTO[];
  inquiries: SurveyInquiryDTO[];
  certificates: SurveyCertificateDTO[];
  aiKnowledge: AiKnowledgeEntryDTO[];
  aiChatLogs: AiChatLogDTO[];
  auditLogs: AuditLogDTO[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettingDTO = {
  id: "default",
  companyName: "PT. Neo Dinamika Usaha",
  tagline: "Accurate, Independent, and Timely Results",
  heroTitle: "Independent Surveyor You Can Rely On",
  heroSubtitle:
    "PT. Neo Dinamika Usaha provides independent marine & cargo inspection, technical consulting, and laboratory analysis services with certified expertise across all Indonesian ports.",
  aboutTitle: "Independent Inspection, Consulting & Laboratory Analysis",
  aboutSummary:
    "PT. Neo Dinamika Usaha is an independent surveyor company engaged in inspection, consulting, and laboratory analysis services. Committed to delivering the best service to clients, we employ experienced experts with certified expertise across diverse inspection types to ensure reliable commercial assurance.",
  officeAddress:
    "Graha MIR Lantai 6 Zona A1, Jl. Pemuda No. 9, Jakarta Timur 13220, Indonesia",
  officePhone: "+62-21-29368919",
  whatsappPrimary: "+62-817-5411-718",
  whatsappSecondary: "+62-813-9963-5721",
  emailMarketing: "marketing@neodinamikausaha.com",
  emailOperations: "jalifata@neodinamikausaha.com",
  announcementEnabled: true,
  announcementText:
    "Fast Response & 24/7 Support Across All Indonesian Ports",
  careersEnabled: true,
  maintenanceMode: false,
  updatedAt: new Date().toISOString(),
};

function createInitialFallbackState(): DevFallbackState {
  const now = new Date().toISOString();
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@neodinamikausaha.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!NDU2026#Secure";

  const jobs: JobPostingDTO[] = [
    {
      id: "job_marine_draft_01",
      slug: "senior-marine-draft-surveyor",
      title: "Senior Marine Draft & Cargo Surveyor",
      department: "Marine Operations",
      location: "Jakarta (Tanjung Priok) & Nationwide Port Deployment",
      employmentType: "FULL_TIME",
      experienceLevel: "3–5 Years",
      salaryRange: "Competitive + Field Allowance",
      summary:
        "Lead independent marine draft surveys, vessel hold inspections, and bulk cargo quantity determination across Indonesian commercial ports.",
      responsibilities: [
        "Execute initial and final draft surveys on bulk carriers, barges, and mother vessels according to UNECE international standards.",
        "Supervise loading and discharging operations to ensure cargo integrity and prevent shortage claims.",
        "Prepare accurate, auditable survey reports and certificates within agreed SLA timelines.",
        "Coordinate closely with vessel masters, port authorities, ship agents, and client representatives.",
      ],
      requirements: [
        "Diploma/Bachelor's degree in Maritime Studies, Naval Architecture, Marine Engineering, or relevant field.",
        "Minimum 3 years hands-on experience as a Marine Draft / Cargo Surveyor.",
        "Strong command of hydrostatic tables, trim/list corrections, and density measurements.",
        "Willing to deploy to ports across Indonesia on short notice.",
      ],
      benefits: [
        "Competitive base salary + vessel attendance & offshore allowances",
        "BPJS Kesehatan & Ketenagakerjaan + complete field safety PPE kit",
        "Marine surveyor certification sponsorship",
      ],
      status: "PUBLISHED",
      closingDate: null,
      applicationsCount: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_lashing_steel_02",
      slug: "lashing-and-steel-product-inspector",
      title: "Lashing & Steel Product Inspector",
      department: "Industrial & Cargo Inspection",
      location: "Cilegon / Gresik / Jakarta",
      employmentType: "FULL_TIME",
      experienceLevel: "2–4 Years",
      salaryRange: "Negotiable + Project Incentive",
      summary:
        "Perform pre-loading steel quality checks, cargo securing/lashing evaluations, and stowage supervision for heavy industrial shipments.",
      responsibilities: [
        "Inspect steel coils, plates, billets, and structural steel for surface condition, dimensions, and packaging compliance.",
        "Evaluate lashing, dunnage, welding, and securing arrangements onboard vessels per IMO CSS Code.",
        "Document photographic evidence and issue detailed pre-loading and lashing certificates.",
      ],
      requirements: [
        "Bachelor's degree in Metallurgical, Mechanical, Industrial, or Marine Engineering.",
        "Experience in steel inspection, project cargo, or marine warranty/lashing surveys.",
        "Familiar with IMO Code of Safe Practice for Cargo Stowage and Securing (CSS Code).",
      ],
      benefits: [
        "Technical certification upskilling & structured career path",
        "Health coverage & operational travel allowance",
      ],
      status: "PUBLISHED",
      closingDate: null,
      applicationsCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_bunker_03",
      slug: "marine-bunker-surveyor",
      title: "Marine Bunker Surveyor",
      department: "Marine Operations",
      location: "Batam / Merak / Balikpapan",
      employmentType: "CONTRACT",
      experienceLevel: "2+ Years",
      salaryRange: "Competitive + Night/Port Allowance",
      summary:
        "Conduct independent bunker quantity surveys (BQS) and representative fuel oil sampling in compliance with ISO 8217 and SS 600 standards.",
      responsibilities: [
        "Measure bunker barge and receiving vessel tanks before and after delivery.",
        "Verify temperature, density, water-cut, and continuous drip sampling integrity.",
        "Identify discrepancies and issue formal Letters of Protest when required.",
      ],
      requirements: [
        "Minimum 2 years experience in Bunker Quantity Survey (BQS) or petroleum gauging.",
        "Understanding of ASTM tables, ISO 8217 fuel standards, and bunker custody transfer protocols.",
        "High integrity, detail-oriented, and physically fit for marine boarding.",
      ],
      benefits: [
        "Performance-based assignment bonus",
        "Full marine safety gear & personal accident insurance",
      ],
      status: "PUBLISHED",
      closingDate: null,
      applicationsCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_lab_analyst_04",
      slug: "laboratory-analyst-coal-mineral",
      title: "Laboratory Analyst (Coal & Minerals)",
      department: "Laboratory Analysis",
      location: "Jakarta Timur / Kalimantan",
      employmentType: "FULL_TIME",
      experienceLevel: "1–3 Years",
      salaryRange: "Competitive",
      summary:
        "Perform standardized sample preparation and laboratory chemical/physical analysis supporting independent commodity certification.",
      responsibilities: [
        "Conduct proximate/ultimate coal analysis, moisture testing, and mineral assaying per ASTM/ISO methods.",
        "Maintain laboratory instrument calibration, QA/QC logs, and HSE compliance.",
        "Compile verified analytical certificates for technical review.",
      ],
      requirements: [
        "Diploma/Bachelor's degree in Chemistry, Chemical Engineering, or Analytical Chemistry.",
        "Familiarity with ISO/IEC 17025 laboratory quality management systems.",
        "Strong analytical precision and documentation discipline.",
      ],
      benefits: [
        "Structured lab career progression & ISO 17025 training",
        "Comprehensive health benefits",
      ],
      status: "PUBLISHED",
      closingDate: null,
      applicationsCount: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    admins: [
      {
        id: "admin_seed_01",
        email: adminEmail,
        name: "System Administrator",
        passwordHash: hashPassword(adminPassword),
        role: "SUPER_ADMIN",
        isActive: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: null,
      },
    ],
    sessions: [],
    settings: { ...DEFAULT_SITE_SETTINGS },
    jobs,
    applications: [
      {
        id: "app_sample_01",
        jobId: "job_marine_draft_01",
        jobTitle: "Senior Marine Draft & Cargo Surveyor",
        fullName: "Rendra Wijaya",
        email: "rendra.wijaya@example.com",
        phone: "+62 812-9001-2233",
        currentLocation: "Jakarta Utara",
        yearsExperience: 4,
        coverLetter:
          "Certified Marine Draft Surveyor with 4 years of experience supervising dry bulk coal and steel shipments at Tanjung Priok, Cigading, and Samarinda anchorage.",
        portfolioUrl: "https://linkedin.com/in/example-surveyor",
        cvStorageKey: null,
        cvOriginalName: null,
        cvSizeBytes: null,
        status: "NEW",
        internalNotes: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
    inquiries: [
      {
        id: "inq_sample_01",
        companyName: "PT Nusantara Maritime Logistics",
        contactName: "Budi Santoso",
        email: "ops@nusantaralogistics.example.com",
        phone: "+62 812-3456-7890",
        serviceType: "Marine Draft Survey",
        portLocation: "Tanjung Priok, Jakarta",
        vesselName: "MV Pacific Horizon",
        estimatedDate: "2026-12-10",
        message: "Requesting initial and final draft survey for 42,000 MT bulk cargo discharge.",
        status: "NEW",
        createdAt: now,
        updatedAt: now,
      },
    ],
    certificates: [
      {
        id: "cert_sample_01",
        certificateNo: "NDU-2026-DS-0842",
        serviceType: "Marine Draft Survey",
        vesselOrBatch: "MV Nusantara Carrier",
        commodity: "Thermal Coal (48,500 MT)",
        portLocation: "Samarinda Anchorage, East Kalimantan",
        issuedDate: "2026-11-18",
        status: "VALID",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "cert_sample_02",
        certificateNo: "NDU-2026-BQ-0319",
        serviceType: "Marine Bunker Survey",
        vesselOrBatch: "MT Pacific Voyager",
        commodity: "VLSFO Marine Fuel (1,250 MT)",
        portLocation: "Tanjung Priok, Jakarta",
        issuedDate: "2026-11-22",
        status: "VALID",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "cert_sample_03",
        certificateNo: "NDU-2026-LS-0514",
        serviceType: "Lashing & Securing Survey",
        vesselOrBatch: "MV Jaya Industrial",
        commodity: "Hot Rolled Steel Coils (14,200 MT)",
        portLocation: "Cigading Port, Cilegon",
        issuedDate: "2026-11-26",
        status: "VALID",
        createdAt: now,
        updatedAt: now,
      },
    ],
    aiKnowledge: [
      {
        id: "kb_docs_01",
        title: "Dokumen Persiapan Survei Ekspor–Impor (L/C & Bill of Lading)",
        category: "Export-Import",
        keywords: [
          "dokumen",
          "syarat",
          "berkas",
          "bill of lading",
          "b/l",
          "packing list",
          "shipping instruction",
          "nomination",
          "documents",
          "requirements",
          "prepare",
        ],
        answerId:
          "**Dokumen yang Umumnya Disiapkan Klien Sebelum Survei:**\n• *Shipping Instruction (SI)* / *Nomination Letter* resmi penunjukan surveyor.\n• *Vessel Particulars* & jadwal *ETA/ETB* kapal di pelabuhan.\n• *Cargo Manifest / Packing List* atau spesifikasi komoditas (untuk *steel*, *coal*, atau kontainer).\n• Untuk *Draft Survey*, kapal menyiapkan *Hydrostatic Tables* & *Sounding Tables* di atas kapal.",
        answerEn:
          "**Documents Typically Needed Before Survey Mobilization:**\n• Official *Nomination Letter* / *Shipping Instruction (SI)*.\n• *Vessel Particulars* and estimated *ETA/ETB* at the port.\n• *Cargo Manifest / Packing List* or commodity specification (steel, coal, bunker, or container).\n• For *Draft Surveys*, the vessel provides certified *Hydrostatic & Sounding Tables* onboard.",
        isActive: true,
        hitCount: 0,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "kb_sla_02",
        title: "Estimasi Waktu Terbit Laporan & Sertifikat Survei",
        category: "Operations SLA",
        keywords: [
          "berapa lama",
          "estimasi waktu",
          "lama proses",
          "kapan keluar",
          "turnaround",
          "lead time",
          "how long",
          "report delivery",
          "terbit laporan",
        ],
        answerId:
          "**Estimasi Waktu Penerbitan Laporan & Sertifikat:**\n• **Preliminary / Daily Report:** Dikirim berkala setiap hari selama operasional bongkar muat berlangsung.\n• **Final Survey Report & Official Certificate:** Umumnya diterbitkan dalam **1–3 hari kerja** setelah *final survey* selesai (untuk uji laboratorium komoditas tertentu mengikuti standar metode ASTM/ISO terkait).",
        answerEn:
          "**Report & Certificate Turnaround Time:**\n• **Preliminary / Daily Updates:** Issued progressively throughout vessel loading/discharging.\n• **Final Survey Report & Official Certificate:** Typically issued within **1–3 business days** after final survey completion (laboratory testing timelines depend on the required ASTM/ISO analytical suite).",
        isActive: true,
        hitCount: 0,
        createdAt: now,
        updatedAt: now,
      },
    ],
    aiChatLogs: [],
    auditLogs: [
      {
        id: "audit_init_01",
        actorId: "admin_seed_01",
        actorEmail: adminEmail,
        action: "SYSTEM_BOOTSTRAP",
        resourceType: "SYSTEM",
        resourceId: "dev-preview",
        ipAddress: "127.0.0.1",
        userAgent: "Next.js Server",
        metadata: { mode: "dev-preview-fallback" },
        createdAt: now,
      },
    ],
  };
}

const globalFallback = globalThis as unknown as {
  __nduDevFallback?: DevFallbackState;
  __nduDbAvailable?: { value: boolean; checkedAt: number };
};

function getFallbackState(): DevFallbackState {
  if (!globalFallback.__nduDevFallback) {
    globalFallback.__nduDevFallback = createInitialFallbackState();
  }
  return globalFallback.__nduDevFallback;
}

export function isDevPreviewFallbackAllowed(): boolean {
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  return process.env.ALLOW_DEV_PREVIEW_FALLBACK !== "false";
}

/**
 * Checks whether PostgreSQL is reachable (cached for 15 seconds in dev to keep SSR crisp).
 */
export async function isPostgresConnected(): Promise<boolean> {
  if (!process.env.DATABASE_URL) {
    return false;
  }

  const cached = globalFallback.__nduDbAvailable;
  if (cached && Date.now() - cached.checkedAt < 15_000) {
    return cached.value;
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    globalFallback.__nduDbAvailable = { value: true, checkedAt: Date.now() };
    return true;
  } catch {
    globalFallback.__nduDbAvailable = { value: false, checkedAt: Date.now() };
    return false;
  }
}

async function usePostgresOrThrow(): Promise<boolean> {
  const connected = await isPostgresConnected();
  if (connected) return true;
  if (isDevPreviewFallbackAllowed()) return false;
  throw new Error("PostgreSQL database connection unavailable in production mode.");
}

// ---------- SITE SETTINGS ----------

export async function getSiteSettings(): Promise<{ data: SiteSettingDTO; storageMode: "postgresql" | "dev-preview" }> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return { data: getFallbackState().settings, storageMode: "dev-preview" };
  }

  const row = await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return {
    storageMode: "postgresql",
    data: {
      ...row,
      updatedAt: row.updatedAt.toISOString(),
    },
  };
}

export async function updateSiteSettings(
  input: Omit<SiteSettingDTO, "id" | "updatedAt">,
  updatedById: string
): Promise<SiteSettingDTO> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    state.settings = {
      ...state.settings,
      ...input,
      updatedAt: new Date().toISOString(),
    };
    return state.settings;
  }

  const row = await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: { ...input, updatedById },
    create: { id: "default", ...input, updatedById },
  });

  return {
    ...row,
    updatedAt: row.updatedAt.toISOString(),
  };
}

// ---------- JOBS ----------

export async function listJobs(options?: {
  publicOnly?: boolean;
  department?: string;
  search?: string;
}): Promise<JobPostingDTO[]> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    let jobs = [...getFallbackState().jobs];
    if (options?.publicOnly) {
      jobs = jobs.filter((j) => j.status === "PUBLISHED");
    }
    if (options?.department && options.department !== "ALL") {
      jobs = jobs.filter((j) => j.department.toLowerCase() === options.department!.toLowerCase());
    }
    if (options?.search) {
      const q = options.search.toLowerCase();
      jobs = jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.department.toLowerCase().includes(q)
      );
    }
    const apps = getFallbackState().applications;
    return jobs.map((j) => ({
      ...j,
      applicationsCount: apps.filter((a) => a.jobId === j.id).length,
    }));
  }

  const rows = await prisma.jobPosting.findMany({
    where: {
      ...(options?.publicOnly ? { status: "PUBLISHED" } : {}),
      ...(options?.department && options.department !== "ALL"
        ? { department: { equals: options.department, mode: "insensitive" } }
        : {}),
      ...(options?.search
        ? {
            OR: [
              { title: { contains: options.search, mode: "insensitive" } },
              { location: { contains: options.search, mode: "insensitive" } },
              { department: { contains: options.search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    department: row.department,
    location: row.location,
    employmentType: row.employmentType,
    experienceLevel: row.experienceLevel,
    salaryRange: row.salaryRange,
    summary: row.summary,
    responsibilities: row.responsibilities,
    requirements: row.requirements,
    benefits: row.benefits,
    status: row.status,
    closingDate: row.closingDate ? row.closingDate.toISOString() : null,
    applicationsCount: row._count.applications,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getJobByIdOrSlug(idOrSlug: string): Promise<JobPostingDTO | null> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return (
      getFallbackState().jobs.find((j) => j.id === idOrSlug || j.slug === idOrSlug) ?? null
    );
  }

  const row = await prisma.jobPosting.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    include: { _count: { select: { applications: true } } },
  });

  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    department: row.department,
    location: row.location,
    employmentType: row.employmentType,
    experienceLevel: row.experienceLevel,
    salaryRange: row.salaryRange,
    summary: row.summary,
    responsibilities: row.responsibilities,
    requirements: row.requirements,
    benefits: row.benefits,
    status: row.status,
    closingDate: row.closingDate ? row.closingDate.toISOString() : null,
    applicationsCount: row._count.applications,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function createJob(input: {
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  experienceLevel: string;
  salaryRange?: string | null;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  status: JobStatus;
  closingDate?: Date | null;
  createdById: string;
}): Promise<JobPostingDTO> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const now = new Date().toISOString();
    const job: JobPostingDTO = {
      id: `job_${crypto.randomBytes(6).toString("hex")}`,
      slug: input.slug,
      title: input.title,
      department: input.department,
      location: input.location,
      employmentType: input.employmentType,
      experienceLevel: input.experienceLevel,
      salaryRange: input.salaryRange ?? null,
      summary: input.summary,
      responsibilities: input.responsibilities,
      requirements: input.requirements,
      benefits: input.benefits,
      status: input.status,
      closingDate: input.closingDate ? input.closingDate.toISOString() : null,
      applicationsCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    getFallbackState().jobs.unshift(job);
    return job;
  }

  const row = await prisma.jobPosting.create({
    data: {
      slug: input.slug,
      title: input.title,
      department: input.department,
      location: input.location,
      employmentType: input.employmentType,
      experienceLevel: input.experienceLevel,
      salaryRange: input.salaryRange ?? null,
      summary: input.summary,
      responsibilities: input.responsibilities,
      requirements: input.requirements,
      benefits: input.benefits,
      status: input.status,
      closingDate: input.closingDate ?? null,
      createdById: input.createdById,
    },
  });

  return {
    ...row,
    closingDate: row.closingDate ? row.closingDate.toISOString() : null,
    applicationsCount: 0,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function updateJob(
  id: string,
  input: Partial<{
    title: string;
    department: string;
    location: string;
    employmentType: EmploymentType;
    experienceLevel: string;
    salaryRange: string | null;
    summary: string;
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    status: JobStatus;
    closingDate: Date | null;
  }>
): Promise<JobPostingDTO | null> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const idx = state.jobs.findIndex((j) => j.id === id);
    if (idx === -1) return null;
    const current = state.jobs[idx];
    const updated: JobPostingDTO = {
      ...current,
      ...input,
      closingDate:
        input.closingDate !== undefined
          ? input.closingDate
            ? input.closingDate.toISOString()
            : null
          : current.closingDate,
      updatedAt: new Date().toISOString(),
    };
    state.jobs[idx] = updated;
    return updated;
  }

  try {
    const row = await prisma.jobPosting.update({
      where: { id },
      data: input,
      include: { _count: { select: { applications: true } } },
    });
    return {
      ...row,
      closingDate: row.closingDate ? row.closingDate.toISOString() : null,
      applicationsCount: row._count.applications,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch {
    return null;
  }
}

export async function deleteJob(id: string): Promise<boolean> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const before = state.jobs.length;
    state.jobs = state.jobs.filter((j) => j.id !== id);
    return state.jobs.length < before;
  }

  try {
    await prisma.jobPosting.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

// ---------- JOB APPLICATIONS ----------

export async function listApplications(): Promise<JobApplicationDTO[]> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return [...getFallbackState().applications].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  const rows = await prisma.jobApplication.findMany({
    include: { job: { select: { title: true } } },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    jobId: row.jobId,
    jobTitle: row.job.title,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    currentLocation: row.currentLocation,
    yearsExperience: row.yearsExperience,
    coverLetter: row.coverLetter,
    portfolioUrl: row.portfolioUrl,
    cvStorageKey: row.cvStorageKey,
    cvOriginalName: row.cvOriginalName,
    cvSizeBytes: row.cvSizeBytes,
    status: row.status,
    internalNotes: row.internalNotes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getApplicationById(id: string): Promise<JobApplicationDTO | null> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return getFallbackState().applications.find((a) => a.id === id) ?? null;
  }

  const row = await prisma.jobApplication.findUnique({
    where: { id },
    include: { job: { select: { title: true } } },
  });
  if (!row) return null;
  return {
    ...row,
    jobTitle: row.job.title,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function createApplication(input: {
  jobId: string;
  fullName: string;
  email: string;
  phone: string;
  currentLocation: string;
  yearsExperience: number;
  coverLetter: string;
  portfolioUrl?: string | null;
  cvStorageKey?: string | null;
  cvOriginalName?: string | null;
  cvSizeBytes?: number | null;
}): Promise<JobApplicationDTO> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const job = state.jobs.find((j) => j.id === input.jobId);
    const now = new Date().toISOString();
    const app: JobApplicationDTO = {
      id: `app_${crypto.randomBytes(6).toString("hex")}`,
      jobId: input.jobId,
      jobTitle: job?.title ?? "Position",
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      currentLocation: input.currentLocation,
      yearsExperience: input.yearsExperience,
      coverLetter: input.coverLetter,
      portfolioUrl: input.portfolioUrl ?? null,
      cvStorageKey: input.cvStorageKey ?? null,
      cvOriginalName: input.cvOriginalName ?? null,
      cvSizeBytes: input.cvSizeBytes ?? null,
      status: "NEW",
      internalNotes: null,
      createdAt: now,
      updatedAt: now,
    };
    state.applications.unshift(app);
    return app;
  }

  const row = await prisma.jobApplication.create({
    data: {
      jobId: input.jobId,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      currentLocation: input.currentLocation,
      yearsExperience: input.yearsExperience,
      coverLetter: input.coverLetter,
      portfolioUrl: input.portfolioUrl ?? null,
      cvStorageKey: input.cvStorageKey ?? null,
      cvOriginalName: input.cvOriginalName ?? null,
      cvSizeBytes: input.cvSizeBytes ?? null,
    },
    include: { job: { select: { title: true } } },
  });

  return {
    ...row,
    jobTitle: row.job.title,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
  internalNotes?: string | null
): Promise<JobApplicationDTO | null> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const idx = state.applications.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    state.applications[idx] = {
      ...state.applications[idx],
      status,
      internalNotes: internalNotes ?? state.applications[idx].internalNotes,
      updatedAt: new Date().toISOString(),
    };
    return state.applications[idx];
  }

  try {
    const row = await prisma.jobApplication.update({
      where: { id },
      data: {
        status,
        ...(internalNotes !== undefined ? { internalNotes } : {}),
      },
      include: { job: { select: { title: true } } },
    });
    return {
      ...row,
      jobTitle: row.job.title,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch {
    return null;
  }
}

// ---------- SURVEY INQUIRIES ----------

export async function listInquiries(): Promise<SurveyInquiryDTO[]> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return [...getFallbackState().inquiries].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  const rows = await prisma.surveyInquiry.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function createInquiry(input: {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  serviceType: string;
  portLocation: string;
  vesselName?: string | null;
  estimatedDate?: string | null;
  message: string;
}): Promise<SurveyInquiryDTO> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const now = new Date().toISOString();
    const record: SurveyInquiryDTO = {
      id: `inq_${crypto.randomBytes(6).toString("hex")}`,
      companyName: input.companyName,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      serviceType: input.serviceType,
      portLocation: input.portLocation,
      vesselName: input.vesselName ?? null,
      estimatedDate: input.estimatedDate ?? null,
      message: input.message,
      status: "NEW",
      createdAt: now,
      updatedAt: now,
    };
    getFallbackState().inquiries.unshift(record);
    return record;
  }

  const row = await prisma.surveyInquiry.create({
    data: {
      companyName: input.companyName,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      serviceType: input.serviceType,
      portLocation: input.portLocation,
      vesselName: input.vesselName ?? null,
      estimatedDate: input.estimatedDate ?? null,
      message: input.message,
    },
  });

  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<SurveyInquiryDTO | null> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const idx = state.inquiries.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    state.inquiries[idx] = {
      ...state.inquiries[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    return state.inquiries[idx];
  }

  try {
    const row = await prisma.surveyInquiry.update({ where: { id }, data: { status } });
    return {
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch {
    return null;
  }
}

// ---------- AUTH / SESSIONS / AUDIT LOGS ----------

export async function findAdminByEmail(email: string): Promise<InternalAdminRecord | null> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return (
      getFallbackState().admins.find((a) => a.email.toLowerCase() === email.toLowerCase()) ?? null
    );
  }
  return prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
}

export async function updateAdminLoginFailure(
  adminId: string,
  failedAttempts: number,
  lockedUntil: Date | null
): Promise<void> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const admin = getFallbackState().admins.find((a) => a.id === adminId);
    if (admin) {
      admin.failedLoginAttempts = failedAttempts;
      admin.lockedUntil = lockedUntil;
    }
    return;
  }
  await prisma.adminUser.update({
    where: { id: adminId },
    data: { failedLoginAttempts: failedAttempts, lockedUntil },
  });
}

export async function resetAdminLoginState(adminId: string): Promise<void> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const admin = getFallbackState().admins.find((a) => a.id === adminId);
    if (admin) {
      admin.failedLoginAttempts = 0;
      admin.lockedUntil = null;
      admin.lastLoginAt = new Date();
    }
    return;
  }
  await prisma.adminUser.update({
    where: { id: adminId },
    data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
}

export async function createDbSession(input: {
  tokenHash: string;
  userId: string;
  ipAddress: string;
  userAgent: string;
  expiresAt: Date;
}): Promise<void> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    getFallbackState().sessions.push({
      id: `sess_${crypto.randomBytes(6).toString("hex")}`,
      tokenHash: input.tokenHash,
      userId: input.userId,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      expiresAt: input.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    });
    return;
  }
  await prisma.session.create({ data: input });
}

export async function findActiveSessionWithUser(tokenHash: string): Promise<{
  sessionId: string;
  user: InternalAdminRecord;
} | null> {
  const pg = await usePostgresOrThrow();
  const now = new Date();

  if (!pg) {
    const state = getFallbackState();
    const sess = state.sessions.find(
      (s) => s.tokenHash === tokenHash && !s.revokedAt && s.expiresAt > now
    );
    if (!sess) return null;
    const user = state.admins.find((a) => a.id === sess.userId && a.isActive);
    if (!user) return null;
    return { sessionId: sess.id, user };
  }

  const sess = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!sess || sess.revokedAt || sess.expiresAt <= now || !sess.user.isActive) {
    return null;
  }

  return { sessionId: sess.id, user: sess.user };
}

export async function revokeDbSession(tokenHash: string): Promise<void> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const sess = getFallbackState().sessions.find((s) => s.tokenHash === tokenHash);
    if (sess) sess.revokedAt = new Date();
    return;
  }
  await prisma.session.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function recordAuditLog(input: {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown> | null;
}): Promise<void> {
  try {
    const pg = await usePostgresOrThrow();
    if (!pg) {
      getFallbackState().auditLogs.unshift({
        id: `audit_${crypto.randomBytes(6).toString("hex")}`,
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail ?? null,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId ?? null,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        metadata: input.metadata ?? null,
        createdAt: new Date().toISOString(),
      });
      return;
    }

    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail ?? null,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId ?? null,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        metadata: (input.metadata ?? undefined) as object | undefined,
      },
    });
  } catch {
    // Audit logging should never crash primary request flow
  }
}

export async function listAuditLogs(limit = 40): Promise<AuditLogDTO[]> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return getFallbackState().auditLogs.slice(0, limit);
  }

  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return rows.map((row) => ({
    id: row.id,
    actorId: row.actorId,
    actorEmail: row.actorEmail,
    action: row.action,
    resourceType: row.resourceType,
    resourceId: row.resourceId,
    ipAddress: row.ipAddress,
    userAgent: row.userAgent,
    metadata: (row.metadata as Record<string, unknown> | null) ?? null,
    createdAt: row.createdAt.toISOString(),
  }));
}

// ---------- SURVEY CERTIFICATES (TRADE-GRADE VERIFICATION) ----------

export async function verifyCertificateByNumber(
  certificateNo: string
): Promise<SurveyCertificateDTO | null> {
  const normalized = certificateNo.trim().toUpperCase();
  if (!normalized) return null;

  const pg = await usePostgresOrThrow();
  if (!pg) {
    return (
      getFallbackState().certificates.find(
        (c) => c.certificateNo.toUpperCase() === normalized
      ) ?? null
    );
  }

  const row = await prisma.surveyCertificate.findUnique({
    where: { certificateNo: normalized },
  });
  if (!row) return null;

  return {
    id: row.id,
    certificateNo: row.certificateNo,
    serviceType: row.serviceType,
    vesselOrBatch: row.vesselOrBatch,
    commodity: row.commodity,
    portLocation: row.portLocation,
    issuedDate: row.issuedDate,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listCertificates(): Promise<SurveyCertificateDTO[]> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return [...getFallbackState().certificates].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  const rows = await prisma.surveyCertificate.findMany({
    orderBy: { createdAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    certificateNo: row.certificateNo,
    serviceType: row.serviceType,
    vesselOrBatch: row.vesselOrBatch,
    commodity: row.commodity,
    portLocation: row.portLocation,
    issuedDate: row.issuedDate,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function createCertificate(input: {
  certificateNo: string;
  serviceType: string;
  vesselOrBatch: string;
  commodity: string;
  portLocation: string;
  issuedDate: string;
  status: CertificateStatus;
  createdById: string;
}): Promise<SurveyCertificateDTO> {
  const normalizedNo = input.certificateNo.trim().toUpperCase();
  const pg = await usePostgresOrThrow();

  if (!pg) {
    const state = getFallbackState();
    if (state.certificates.some((c) => c.certificateNo.toUpperCase() === normalizedNo)) {
      throw new Error("Nomor sertifikat sudah terdaftar.");
    }
    const now = new Date().toISOString();
    const record: SurveyCertificateDTO = {
      id: `cert_${crypto.randomBytes(6).toString("hex")}`,
      certificateNo: normalizedNo,
      serviceType: input.serviceType,
      vesselOrBatch: input.vesselOrBatch,
      commodity: input.commodity,
      portLocation: input.portLocation,
      issuedDate: input.issuedDate,
      status: input.status,
      createdAt: now,
      updatedAt: now,
    };
    state.certificates.unshift(record);
    return record;
  }

  const row = await prisma.surveyCertificate.create({
    data: {
      certificateNo: normalizedNo,
      serviceType: input.serviceType,
      vesselOrBatch: input.vesselOrBatch,
      commodity: input.commodity,
      portLocation: input.portLocation,
      issuedDate: input.issuedDate,
      status: input.status,
      createdById: input.createdById,
    },
  });

  return {
    id: row.id,
    certificateNo: row.certificateNo,
    serviceType: row.serviceType,
    vesselOrBatch: row.vesselOrBatch,
    commodity: row.commodity,
    portLocation: row.portLocation,
    issuedDate: row.issuedDate,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function updateCertificateStatus(
  id: string,
  status: CertificateStatus
): Promise<SurveyCertificateDTO | null> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const idx = state.certificates.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    state.certificates[idx] = {
      ...state.certificates[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    return state.certificates[idx];
  }

  try {
    const row = await prisma.surveyCertificate.update({
      where: { id },
      data: { status },
    });
    return {
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch {
    return null;
  }
}

export async function deleteCertificate(id: string): Promise<boolean> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const before = state.certificates.length;
    state.certificates = state.certificates.filter((c) => c.id !== id);
    return state.certificates.length < before;
  }

  try {
    await prisma.surveyCertificate.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

// ---------- AI DYNAMIC KNOWLEDGE BASE & CHAT LOG MONITORING ----------

export async function listAiKnowledge(activeOnly = false): Promise<AiKnowledgeEntryDTO[]> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const entries = [...getFallbackState().aiKnowledge];
    return activeOnly ? entries.filter((e) => e.isActive) : entries;
  }

  const rows = await prisma.aiKnowledgeEntry.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    orderBy: [{ hitCount: "desc" }, { createdAt: "desc" }],
  });

  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function createAiKnowledge(input: {
  title: string;
  category: string;
  keywords: string[];
  answerId: string;
  answerEn: string;
  isActive: boolean;
  createdById: string;
}): Promise<AiKnowledgeEntryDTO> {
  const normalizedKeywords = input.keywords.map((k) => k.trim().toLowerCase()).filter(Boolean);
  const pg = await usePostgresOrThrow();

  if (!pg) {
    const now = new Date().toISOString();
    const record: AiKnowledgeEntryDTO = {
      id: `kb_${crypto.randomBytes(6).toString("hex")}`,
      title: input.title,
      category: input.category,
      keywords: normalizedKeywords,
      answerId: input.answerId,
      answerEn: input.answerEn,
      isActive: input.isActive,
      hitCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    getFallbackState().aiKnowledge.unshift(record);
    return record;
  }

  const row = await prisma.aiKnowledgeEntry.create({
    data: {
      title: input.title,
      category: input.category,
      keywords: normalizedKeywords,
      answerId: input.answerId,
      answerEn: input.answerEn,
      isActive: input.isActive,
      createdById: input.createdById,
    },
  });

  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function updateAiKnowledge(
  id: string,
  input: Partial<{
    title: string;
    category: string;
    keywords: string[];
    answerId: string;
    answerEn: string;
    isActive: boolean;
  }>
): Promise<AiKnowledgeEntryDTO | null> {
  const normalizedInput = {
    ...input,
    ...(input.keywords
      ? { keywords: input.keywords.map((k) => k.trim().toLowerCase()).filter(Boolean) }
      : {}),
  };

  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const idx = state.aiKnowledge.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    state.aiKnowledge[idx] = {
      ...state.aiKnowledge[idx],
      ...normalizedInput,
      updatedAt: new Date().toISOString(),
    };
    return state.aiKnowledge[idx];
  }

  try {
    const row = await prisma.aiKnowledgeEntry.update({
      where: { id },
      data: normalizedInput,
    });
    return {
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch {
    return null;
  }
}

export async function deleteAiKnowledge(id: string): Promise<boolean> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const before = state.aiKnowledge.length;
    state.aiKnowledge = state.aiKnowledge.filter((e) => e.id !== id);
    return state.aiKnowledge.length < before;
  }

  try {
    await prisma.aiKnowledgeEntry.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

export async function incrementAiKnowledgeHit(id: string): Promise<void> {
  try {
    const pg = await usePostgresOrThrow();
    if (!pg) {
      const entry = getFallbackState().aiKnowledge.find((e) => e.id === id);
      if (entry) entry.hitCount += 1;
      return;
    }
    await prisma.aiKnowledgeEntry.update({
      where: { id },
      data: { hitCount: { increment: 1 } },
    });
  } catch {
    // Non-critical telemetry
  }
}

export async function recordAiChatLog(input: {
  question: string;
  answerPreview: string;
  matchedTopic?: string | null;
  inScope: boolean;
  wasUnanswered: boolean;
  locale: string;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    const pg = await usePostgresOrThrow();
    if (!pg) {
      const state = getFallbackState();
      state.aiChatLogs.unshift({
        id: `chat_${crypto.randomBytes(6).toString("hex")}`,
        question: input.question.slice(0, 500),
        answerPreview: input.answerPreview.slice(0, 260),
        matchedTopic: input.matchedTopic ?? null,
        inScope: input.inScope,
        wasUnanswered: input.wasUnanswered,
        locale: input.locale,
        resolved: false,
        ipAddress: input.ipAddress ?? null,
        createdAt: new Date().toISOString(),
      });
      // Keep dev in-memory logs bounded
      if (state.aiChatLogs.length > 200) {
        state.aiChatLogs.length = 200;
      }
      return;
    }

    await prisma.aiChatLog.create({
      data: {
        question: input.question.slice(0, 500),
        answerPreview: input.answerPreview.slice(0, 260),
        matchedTopic: input.matchedTopic ?? null,
        inScope: input.inScope,
        wasUnanswered: input.wasUnanswered,
        locale: input.locale,
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch {
    // Chat logging should never block user replies
  }
}

export async function listAiChatLogs(limit = 100): Promise<AiChatLogDTO[]> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    return getFallbackState().aiChatLogs.slice(0, limit);
  }

  const rows = await prisma.aiChatLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function resolveAiChatLog(id: string, resolved: boolean): Promise<AiChatLogDTO | null> {
  const pg = await usePostgresOrThrow();
  if (!pg) {
    const state = getFallbackState();
    const idx = state.aiChatLogs.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    state.aiChatLogs[idx] = { ...state.aiChatLogs[idx], resolved };
    return state.aiChatLogs[idx];
  }

  try {
    const row = await prisma.aiChatLog.update({
      where: { id },
      data: { resolved },
    });
    return {
      ...row,
      createdAt: row.createdAt.toISOString(),
    };
  } catch {
    return null;
  }
}
