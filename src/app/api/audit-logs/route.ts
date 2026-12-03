import { NextResponse } from "next/server";
import { listAuditLogs } from "@/lib/data-store";
import { requireAdminRole } from "@/lib/security/session";

export async function GET() {
  const auth = await requireAdminRole(["SUPER_ADMIN"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const logs = await listAuditLogs(60);
  return NextResponse.json({ logs });
}
