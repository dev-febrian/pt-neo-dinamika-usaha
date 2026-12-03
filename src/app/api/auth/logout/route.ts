import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { clearAdminSession, getCurrentAdminSession } from "@/lib/security/session";

export async function POST(request: NextRequest) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const current = await getCurrentAdminSession();
  await clearAdminSession();

  if (current) {
    await recordAuditLog({
      actorId: current.id,
      actorEmail: current.email,
      action: "AUTH_LOGOUT",
      resourceType: "AUTH",
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    });
  }

  return NextResponse.json({ ok: true });
}
