import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, updateApplicationStatus } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { applicationStatusUpdateSchema } from "@/lib/security/validation";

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = applicationStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Status lamaran tidak valid." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const updated = await updateApplicationStatus(
    id,
    parsed.data.status,
    parsed.data.internalNotes
  );

  if (!updated) {
    return NextResponse.json({ error: "Lamaran tidak ditemukan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "APPLICATION_STATUS_UPDATED",
    resourceType: "JOB_APPLICATION",
    resourceId: updated.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: { status: updated.status },
  });

  return NextResponse.json({ application: updated });
}
