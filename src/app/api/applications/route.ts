import { NextRequest, NextResponse } from "next/server";
import {
  createApplication,
  getJobByIdOrSlug,
  listApplications,
  recordAuditLog,
} from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { savePrivateCvPdf } from "@/lib/security/uploads";
import { applicationCreateSchema } from "@/lib/security/validation";

export async function GET() {
  const auth = await requireAdminRole(["SUPER_ADMIN", "HR_MANAGER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const applications = await listApplications();
  return NextResponse.json({ applications });
}

export async function POST(request: NextRequest) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const rate = checkRateLimit(request, {
    bucket: "job_application",
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak pengiriman lamaran. Silakan coba beberapa menit lagi." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  let rawFields: Record<string, unknown> = {};
  let cvFile: File | null = null;

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      rawFields = {
        jobId: String(formData.get("jobId") ?? ""),
        fullName: String(formData.get("fullName") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        currentLocation: String(formData.get("currentLocation") ?? ""),
        yearsExperience: Number(formData.get("yearsExperience") ?? 0),
        coverLetter: String(formData.get("coverLetter") ?? ""),
        portfolioUrl: formData.get("portfolioUrl") ? String(formData.get("portfolioUrl")) : null,
      };
      const uploaded = formData.get("cv");
      if (uploaded instanceof File && uploaded.size > 0) {
        cvFile = uploaded;
      }
    } else {
      rawFields = (await request.json()) as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json({ error: "Format data lamaran tidak valid." }, { status: 400 });
  }

  const parsed = applicationCreateSchema.safeParse(rawFields);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data lamaran tidak lengkap." },
      { status: 400 }
    );
  }

  const job = await getJobByIdOrSlug(parsed.data.jobId);
  if (!job || job.status !== "PUBLISHED") {
    return NextResponse.json(
      { error: "Lowongan yang dipilih sudah tidak tersedia atau ditutup." },
      { status: 404 }
    );
  }

  let cvMeta: { storageKey: string; originalName: string; sizeBytes: number } | null = null;
  if (cvFile) {
    try {
      cvMeta = await savePrivateCvPdf(cvFile);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Upload CV gagal." },
        { status: 400 }
      );
    }
  }

  const application = await createApplication({
    jobId: job.id,
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    currentLocation: parsed.data.currentLocation,
    yearsExperience: parsed.data.yearsExperience,
    coverLetter: parsed.data.coverLetter,
    portfolioUrl: parsed.data.portfolioUrl || null,
    cvStorageKey: cvMeta?.storageKey ?? null,
    cvOriginalName: cvMeta?.originalName ?? null,
    cvSizeBytes: cvMeta?.sizeBytes ?? null,
  });

  await recordAuditLog({
    actorEmail: parsed.data.email,
    action: "APPLICATION_SUBMITTED",
    resourceType: "JOB_APPLICATION",
    resourceId: application.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: { jobId: job.id, jobTitle: job.title, hasCv: Boolean(cvMeta) },
  });

  return NextResponse.json(
    {
      application: {
        id: application.id,
        jobTitle: application.jobTitle,
        createdAt: application.createdAt,
      },
    },
    { status: 201 }
  );
}
