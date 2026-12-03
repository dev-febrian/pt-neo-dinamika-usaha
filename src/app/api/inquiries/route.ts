import { NextRequest, NextResponse } from "next/server";
import { createInquiry, listInquiries, recordAuditLog } from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { requireAdminRole } from "@/lib/security/session";
import { surveyInquiryCreateSchema } from "@/lib/security/validation";

export async function GET() {
  const auth = await requireAdminRole(["SUPER_ADMIN", "HR_MANAGER", "CONTENT_EDITOR"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const inquiries = await listInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(request: NextRequest) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const rate = checkRateLimit(request, {
    bucket: "survey_inquiry",
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi beberapa menit lagi atau hubungi WhatsApp 24 Jam." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = surveyInquiryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data permintaan survei tidak valid." },
      { status: 400 }
    );
  }

  const inquiry = await createInquiry({
    ...parsed.data,
    vesselName: parsed.data.vesselName || null,
    estimatedDate: parsed.data.estimatedDate || null,
  });

  await recordAuditLog({
    actorEmail: parsed.data.email,
    action: "SURVEY_INQUIRY_CREATED",
    resourceType: "SURVEY_INQUIRY",
    resourceId: inquiry.id,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    metadata: {
      companyName: inquiry.companyName,
      serviceType: inquiry.serviceType,
      portLocation: inquiry.portLocation,
    },
  });

  return NextResponse.json({ inquiry: { id: inquiry.id, createdAt: inquiry.createdAt } }, { status: 201 });
}
