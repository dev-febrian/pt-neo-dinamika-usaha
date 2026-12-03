import { NextRequest, NextResponse } from "next/server";
import { getApplicationById, recordAuditLog } from "@/lib/data-store";
import { getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { readPrivateCvPdf } from "@/lib/security/uploads";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminRole(["SUPER_ADMIN", "HR_MANAGER"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const app = await getApplicationById(id);
  if (!app || !app.cvStorageKey) {
    return NextResponse.json({ error: "File CV tidak ditemukan." }, { status: 404 });
  }

  const buffer = await readPrivateCvPdf(app.cvStorageKey);
  if (!buffer) {
    return NextResponse.json({ error: "File CV tidak tersedia di penyimpanan." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "APPLICATION_CV_DOWNLOADED",
    resourceType: "JOB_APPLICATION",
    resourceId: app.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
  });

  const safeDownloadName = (app.cvOriginalName || "applicant-cv.pdf").replace(/"/g, "");

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeDownloadName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
