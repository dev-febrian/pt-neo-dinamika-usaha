import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, updateInquiryStatus } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { inquiryStatusUpdateSchema } from "@/lib/security/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const auth = await requireAdminRole(["SUPER_ADMIN", "HR_MANAGER", "CONTENT_EDITOR"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = inquiryStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status inquiry tidak valid." }, { status: 400 });
  }

  const { id } = await context.params;
  const updated = await updateInquiryStatus(id, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ error: "Inquiry tidak ditemukan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "SURVEY_INQUIRY_UPDATED",
    resourceType: "SURVEY_INQUIRY",
    resourceId: updated.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: { status: updated.status },
  });

  return NextResponse.json({ inquiry: updated });
}
