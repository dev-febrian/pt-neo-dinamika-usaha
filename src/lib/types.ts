export type AdminRole = "SUPER_ADMIN" | "HR_MANAGER" | "CONTENT_EDITOR";
export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";
export type EmploymentType = "FULL_TIME" | "CONTRACT" | "PROJECT_BASED" | "INTERNSHIP";
export type ApplicationStatus = "NEW" | "REVIEWING" | "INTERVIEW" | "OFFERED" | "REJECTED";
export type InquiryStatus = "NEW" | "CONTACTED" | "QUOTED" | "COMPLETED" | "ARCHIVED";
export type CertificateStatus = "VALID" | "REVOKED" | "EXPIRED";

export interface AdminUserDTO {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
}

export interface JobPostingDTO {
  id: string;
  slug: string;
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
  closingDate: string | null;
  applicationsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface JobApplicationDTO {
  id: string;
  jobId: string;
  jobTitle?: string;
  fullName: string;
  email: string;
  phone: string;
  currentLocation: string;
  yearsExperience: number;
  coverLetter: string;
  portfolioUrl: string | null;
  cvStorageKey: string | null;
  cvOriginalName: string | null;
  cvSizeBytes: number | null;
  status: ApplicationStatus;
  internalNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SurveyInquiryDTO {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  serviceType: string;
  portLocation: string;
  vesselName: string | null;
  estimatedDate: string | null;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettingDTO {
  id: string;
  companyName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutSummary: string;
  officeAddress: string;
  officePhone: string;
  whatsappPrimary: string;
  whatsappSecondary: string;
  emailMarketing: string;
  emailOperations: string;
  announcementEnabled: boolean;
  announcementText: string;
  careersEnabled: boolean;
  maintenanceMode: boolean;
  updatedAt: string;
}

export interface AuditLogDTO {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface SurveyCertificateDTO {
  id: string;
  certificateNo: string;
  serviceType: string;
  vesselOrBatch: string;
  commodity: string;
  portLocation: string;
  issuedDate: string;
  status: CertificateStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AiKnowledgeEntryDTO {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  answerId: string;
  answerEn: string;
  isActive: boolean;
  hitCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AiChatLogDTO {
  id: string;
  question: string;
  answerPreview: string;
  matchedTopic: string | null;
  inScope: boolean;
  wasUnanswered: boolean;
  locale: string;
  resolved: boolean;
  ipAddress: string | null;
  createdAt: string;
}
