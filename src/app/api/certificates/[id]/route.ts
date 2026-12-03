import { NextRequest, NextResponse } from "next/server";
import { deleteCertificate, recordAuditLog, updateCertificateStatus } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { certificateStatusUpdateSchema } from "@/lib/security/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const auth = await requireAdminRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = certificateStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status sertifikat tidak valid." }, { status: 400 });
  }

  const { id } = await context.params;
  const updated = await updateCertificateStatus(id, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ error: "Sertifikat tidak ditemukan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "CERTIFICATE_STATUS_UPDATED",
    resourceType: "SURVEY_CERTIFICATE",
    resourceId: updated.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: { certificateNo: updated.certificateNo, status: updated.status },
  });

  return NextResponse.json({ certificate: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const auth = await requireAdminRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const ok = await deleteCertificate(id);
  if (!ok) {
    return NextResponse.json({ error: "Sertifikat tidak ditemukan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "CERTIFICATE_DELETED",
    resourceType: "SURVEY_CERTIFICATE",
    resourceId: id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
  });

  return NextResponse.json({ ok: true });
}
