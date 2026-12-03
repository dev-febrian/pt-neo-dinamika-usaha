import { NextRequest, NextResponse } from "next/server";
import { resolveAiChatLog } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { requireAdminRole } from "@/lib/security/session";
import { aiChatLogResolveSchema } from "@/lib/security/validation";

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

  const parsed = aiChatLogResolveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const { id } = await context.params;
  const updated = await resolveAiChatLog(id, parsed.data.resolved);
  if (!updated) {
    return NextResponse.json({ error: "Log chat tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ log: updated });
}
