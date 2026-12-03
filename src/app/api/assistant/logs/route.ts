import { NextResponse } from "next/server";
import { listAiChatLogs } from "@/lib/data-store";
import { requireAdminRole } from "@/lib/security/session";

export async function GET() {
  const auth = await requireAdminRole(["SUPER_ADMIN", "CONTENT_EDITOR", "HR_MANAGER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const logs = await listAiChatLogs(120);
  return NextResponse.json({ logs });
}
