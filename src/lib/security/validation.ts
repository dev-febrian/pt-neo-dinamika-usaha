import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid").max(160).toLowerCase(),
  password: z.string().min(8, "Password minimal 8 karakter").max(128),
});

export const jobCreateSchema = z.object({
  title: z.string().trim().min(3, "Judul lowongan minimal 3 karakter").max(120),
  department: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  employmentType: z.enum(["FULL_TIME", "CONTRACT", "PROJECT_BASED", "INTERNSHIP"]),
  experienceLevel: z.string().trim().min(2).max(80),
  salaryRange: z.string().trim().max(80).optional().nullable(),
  summary: z.string().trim().min(20, "Ringkasan minimal 20 karakter").max(1500),
  responsibilities: z.array(z.string().trim().min(3).max(300)).min(1).max(20),
  requirements: z.array(z.string().trim().min(3).max(300)).min(1).max(20),
  benefits: z.array(z.string().trim().min(2).max(200)).max(15).default([]),
  status: z.enum(["DRAFT", "PUBLISHED", "CLOSED"]).default("DRAFT"),
  closingDate: z.string().trim().optional().nullable(),
});

export const jobUpdateSchema = jobCreateSchema.partial();

export const applicationCreateSchema = z.object({
  jobId: z.string().trim().min(2).max(64),
  fullName: z.string().trim().min(2, "Nama lengkap wajib diisi").max(120),
  email: z.string().trim().email("Email tidak valid").max(160).toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(8, "Nomor telepon tidak valid")
    .max(30)
    .regex(/^[+0-9\s\-()]+$/, "Nomor telepon hanya boleh angka dan simbol + - ( )"),
  currentLocation: z.string().trim().min(2).max(120),
  yearsExperience: z.coerce.number().int().min(0).max(50),
  coverLetter: z.string().trim().min(20, "Ceritakan singkat pengalaman Anda (min. 20 karakter)").max(4000),
  portfolioUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .nullable()
    .refine(
      (val) => !val || /^https?:\/\//i.test(val),
      "URL portfolio/LinkedIn harus diawali http:// atau https://"
    ),
});

export const applicationStatusUpdateSchema = z.object({
  status: z.enum(["NEW", "REVIEWING", "INTERVIEW", "OFFERED", "REJECTED"]),
  internalNotes: z.string().trim().max(2000).optional().nullable(),
});

export const surveyInquiryCreateSchema = z.object({
  companyName: z.string().trim().min(2, "Nama perusahaan wajib diisi").max(140),
  contactName: z.string().trim().min(2, "Nama PIC wajib diisi").max(120),
  email: z.string().trim().email("Email tidak valid").max(160).toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(8, "Nomor telepon/WA tidak valid")
    .max(30)
    .regex(/^[+0-9\s\-()]+$/, "Nomor telepon tidak valid"),
  serviceType: z.string().trim().min(2).max(100),
  portLocation: z.string().trim().min(2, "Lokasi pelabuhan wajib diisi").max(140),
  vesselName: z.string().trim().max(120).optional().nullable(),
  estimatedDate: z.string().trim().max(40).optional().nullable(),
  message: z.string().trim().min(10, "Detail kebutuhan minimal 10 karakter").max(3000),
});

export const inquiryStatusUpdateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUOTED", "COMPLETED", "ARCHIVED"]),
});

export const certificateCreateSchema = z.object({
  certificateNo: z
    .string()
    .trim()
    .toUpperCase()
    .min(5, "Nomor sertifikat minimal 5 karakter")
    .max(48)
    .regex(/^[A-Z0-9\-/]+$/, "Nomor sertifikat hanya boleh huruf, angka, - dan /"),
  serviceType: z.string().trim().min(2).max(100),
  vesselOrBatch: z.string().trim().min(2).max(140),
  commodity: z.string().trim().min(2).max(120),
  portLocation: z.string().trim().min(2).max(140),
  issuedDate: z.string().trim().min(4).max(30),
  status: z.enum(["VALID", "REVOKED", "EXPIRED"]).default("VALID"),
});

export const certificateStatusUpdateSchema = z.object({
  status: z.enum(["VALID", "REVOKED", "EXPIRED"]),
});

export const aiKnowledgeCreateSchema = z.object({
  title: z.string().trim().min(3, "Judul materi minimal 3 karakter").max(140),
  category: z.string().trim().min(2).max(60),
  keywords: z
    .array(z.string().trim().min(2).max(60))
    .min(1, "Minimal 1 kata kunci pemicu")
    .max(30),
  answerId: z.string().trim().min(15, "Jawaban Bahasa Indonesia minimal 15 karakter").max(3000),
  answerEn: z.string().trim().min(15, "Jawaban Bahasa Inggris minimal 15 karakter").max(3000),
  isActive: z.boolean().default(true),
});

export const aiKnowledgeUpdateSchema = aiKnowledgeCreateSchema.partial();

export const aiChatLogResolveSchema = z.object({
  resolved: z.boolean(),
});

export const siteSettingUpdateSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(4).max(160),
  heroTitle: z.string().trim().min(6).max(180),
  heroSubtitle: z.string().trim().min(10).max(500),
  aboutTitle: z.string().trim().min(6).max(180),
  aboutSummary: z.string().trim().min(20).max(1200),
  officeAddress: z.string().trim().min(10).max(300),
  officePhone: z.string().trim().min(6).max(40),
  whatsappPrimary: z.string().trim().min(8).max(40),
  whatsappSecondary: z.string().trim().min(8).max(40),
  emailMarketing: z.string().trim().email().max(160),
  emailOperations: z.string().trim().email().max(160),
  announcementEnabled: z.boolean(),
  announcementText: z.string().trim().max(240),
  careersEnabled: z.boolean(),
  maintenanceMode: z.boolean(),
});

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || "career"}-${suffix}`;
}

/**
 * Validates uploaded PDF binary using magic bytes (%PDF-) and size limit (5 MB).
 */
export const MAX_CV_BYTES = 5 * 1024 * 1024;

export function validatePdfBuffer(buffer: Buffer, originalName: string): { ok: boolean; error?: string } {
  if (buffer.byteLength === 0) {
    return { ok: false, error: "File CV kosong." };
  }
  if (buffer.byteLength > MAX_CV_BYTES) {
    return { ok: false, error: "Ukuran CV maksimal 5 MB." };
  }
  if (!originalName.toLowerCase().endsWith(".pdf")) {
    return { ok: false, error: "Format CV harus PDF (.pdf)." };
  }
  // PDF magic bytes: 25 50 44 46 2D ("%PDF-")
  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    return { ok: false, error: "File tidak terdeteksi sebagai dokumen PDF yang valid." };
  }
  return { ok: true };
}
