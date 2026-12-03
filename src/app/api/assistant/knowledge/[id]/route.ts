import { NextRequest, NextResponse } from "next/server";
import { deleteAiKnowledge, recordAuditLog, updateAiKnowledge } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { aiKnowledgeUpdateSchema } from "@/lib/security/validation";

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

  const parsed = aiKnowledgeUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data pembaruan tidak valid." }, { status: 400 });
  }

  const { id } = await context.params;
  const updated = await updateAiKnowledge(id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Dokumen knowledge tidak ditemukan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "AI_KNOWLEDGE_UPDATED",
    resourceType: "AI_KNOWLEDGE",
    resourceId: updated.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: { title: updated.title, isActive: updated.isActive },
  });

  return NextResponse.json({ entry: updated });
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
  const ok = await deleteAiKnowledge(id);
  if (!ok) {
    return NextResponse.json({ error: "Dokumen knowledge tidak ditemukan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "AI_KNOWLEDGE_DELETED",
    resourceType: "AI_KNOWLEDGE",
    resourceId: id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
  });

  return NextResponse.json({ ok: true });
}
