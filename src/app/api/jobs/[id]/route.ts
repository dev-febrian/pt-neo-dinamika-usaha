import { NextRequest, NextResponse } from "next/server";
import { deleteJob, getJobByIdOrSlug, recordAuditLog, updateJob } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { getCurrentAdminSession, requireAdminRole } from "@/lib/security/session";
import { jobUpdateSchema } from "@/lib/security/validation";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const job = await getJobByIdOrSlug(id);
  if (!job) {
    return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 404 });
  }

  if (job.status !== "PUBLISHED") {
    const admin = await getCurrentAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 404 });
    }
  }

  return NextResponse.json({ job });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const auth = await requireAdminRole(["SUPER_ADMIN", "HR_MANAGER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = jobUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid." },
      { status: 400 }
    );
  }

  const { closingDate: closingDateRaw, ...rest } = parsed.data;
  let closingDate: Date | null | undefined = undefined;
  if (closingDateRaw !== undefined) {
    if (!closingDateRaw) {
      closingDate = null;
    } else {
      const d = new Date(closingDateRaw);
      if (Number.isNaN(d.getTime())) {
        return NextResponse.json({ error: "Tanggal penutupan tidak valid." }, { status: 400 });
      }
      closingDate = d;
    }
  }

  const updated = await updateJob(id, { ...rest, closingDate });
  if (!updated) {
    return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "JOB_UPDATED",
    resourceType: "JOB_POSTING",
    resourceId: updated.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: { title: updated.title, status: updated.status },
  });

  return NextResponse.json({ job: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const auth = await requireAdminRole(["SUPER_ADMIN", "HR_MANAGER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const deleted = await deleteJob(id);
  if (!deleted) {
    return NextResponse.json({ error: "Lowongan tidak ditemukan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "JOB_DELETED",
    resourceType: "JOB_POSTING",
    resourceId: id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
  });

  return NextResponse.json({ ok: true });
}
