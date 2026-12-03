import { NextRequest, NextResponse } from "next/server";
import { createAiKnowledge, listAiKnowledge, recordAuditLog } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { aiKnowledgeCreateSchema } from "@/lib/security/validation";

export async function GET() {
  const auth = await requireAdminRole(["SUPER_ADMIN", "CONTENT_EDITOR", "HR_MANAGER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const entries = await listAiKnowledge(false);
  return NextResponse.json({ entries });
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

  const parsed = aiKnowledgeCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data materi knowledge base tidak valid." },
      { status: 400 }
    );
  }

  const entry = await createAiKnowledge({
    ...parsed.data,
    createdById: auth.user.id,
  });

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "AI_KNOWLEDGE_CREATED",
    resourceType: "AI_KNOWLEDGE",
    resourceId: entry.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: { title: entry.title, keywordsCount: entry.keywords.length },
  });

  return NextResponse.json({ entry }, { status: 201 });
}
