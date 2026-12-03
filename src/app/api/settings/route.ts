import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings, recordAuditLog, updateSiteSettings } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { siteSettingUpdateSchema } from "@/lib/security/validation";

export async function GET() {
  const result = await getSiteSettings();
  return NextResponse.json({ settings: result.data, storageMode: result.storageMode });
}

export async function PUT(request: NextRequest) {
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

  const parsed = siteSettingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Pengaturan situs tidak valid." },
      { status: 400 }
    );
  }

  const updated = await updateSiteSettings(parsed.data, auth.user.id);

  await recordAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "SITE_SETTINGS_UPDATED",
    resourceType: "SITE_SETTING",
    resourceId: "default",
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: {
      announcementEnabled: updated.announcementEnabled,
      careersEnabled: updated.careersEnabled,
      maintenanceMode: updated.maintenanceMode,
    },
  });

  return NextResponse.json({ settings: updated });
}
