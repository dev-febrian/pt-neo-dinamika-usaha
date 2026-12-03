import { NextRequest, NextResponse } from "next/server";
import { createCertificate, listCertificates, recordAuditLog } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { certificateCreateSchema } from "@/lib/security/validation";

export async function GET() {
  const auth = await requireAdminRole(["SUPER_ADMIN", "CONTENT_EDITOR", "HR_MANAGER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const certificates = await listCertificates();
  return NextResponse.json({ certificates });
}

export async function POST(request: NextRequest) {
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

  const parsed = certificateCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data sertifikat tidak valid." },
      { status: 400 }
    );
  }

  try {
    const certificate = await createCertificate({
      ...parsed.data,
      createdById: auth.user.id,
    });

    await recordAuditLog({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "CERTIFICATE_REGISTERED",
      resourceType: "SURVEY_CERTIFICATE",
      resourceId: certificate.id,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
      metadata: { certificateNo: certificate.certificateNo, status: certificate.status },
    });

    return NextResponse.json({ certificate }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mendaftarkan nomor sertifikat." },
      { status: 409 }
    );
  }
}
