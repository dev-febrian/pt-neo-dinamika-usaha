import { NextRequest, NextResponse } from "next/server";
import { createJob, listJobs, recordAuditLog } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { getCurrentAdminSession, requireAdminRole } from "@/lib/security/session";
import { jobCreateSchema, slugifyTitle } from "@/lib/security/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");
  const department = searchParams.get("department") ?? undefined;
  const search = searchParams.get("search") ?? undefined;

  let publicOnly = true;
  if (scope === "all") {
    const admin = await getCurrentAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    publicOnly = false;
  }

  const jobs = await listJobs({ publicOnly, department, search });
  return NextResponse.json({ jobs });
}

export async function POST(request: NextRequest) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const auth = await requireAdminRole(["SUPER_ADMIN", "HR_MANAGER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = jobCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data lowongan tidak valid." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const closingDate = data.closingDate ? new Date(data.closingDate) : null;
  if (closingDate && Number.isNaN(closingDate.getTime())) {
    return NextResponse.json({ error: "Format tanggal penutupan tidak valid." }, { status: 400 });
  }

  const job = await createJob({
    slug: slugifyTitle(data.title),
    title: data.title,
    department: data.department,
    location: data.location,
    employmentType: data.employmentType,
    experienceLevel: data.experienceLevel,
    salaryRange: data.salaryRange ?? null,
    summary: data.summary,
    responsibilities: data.responsibilities,
    requirements: data.requirements,
    benefits: data.benefits,
    status: data.status,
    closingDate,
    createdById: auth.user.id,
  });

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "JOB_CREATED",
    resourceType: "JOB_POSTING",
    resourceId: job.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: { title: job.title, status: job.status },
  });

  return NextResponse.json({ job }, { status: 201 });
}
