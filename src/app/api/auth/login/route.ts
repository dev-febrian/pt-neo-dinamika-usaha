import { NextRequest, NextResponse } from "next/server";
import {
  findAdminByEmail,
  recordAuditLog,
  resetAdminLoginState,
  updateAdminLoginFailure,
} from "@/lib/data-store";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { verifyPassword } from "@/lib/security/password";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { issueAdminSession } from "@/lib/security/session";
import { loginSchema } from "@/lib/security/validation";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(request: NextRequest) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const rate = checkRateLimit(request, {
    bucket: "admin_login",
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Coba lagi nanti." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input login tidak valid." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  const ipAddress = getClientIp(request);
  const userAgent = request.headers.get("user-agent")?.slice(0, 240) ?? "unknown";

  const admin = await findAdminByEmail(email);

  if (!admin || !admin.isActive) {
    await recordAuditLog({
      actorEmail: email,
      action: "AUTH_LOGIN_FAILED",
      resourceType: "AUTH",
      ipAddress,
      userAgent,
      metadata: { reason: "unknown_or_inactive_account" },
    });
    return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
  }

  if (admin.lockedUntil && admin.lockedUntil.getTime() > Date.now()) {
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "AUTH_LOGIN_BLOCKED_LOCKOUT",
      resourceType: "AUTH",
      ipAddress,
      userAgent,
    });
    return NextResponse.json(
      { error: "Akun terkunci sementara karena percobaan login gagal berulang. Coba 15 menit lagi." },
      { status: 423 }
    );
  }

  const valid = verifyPassword(password, admin.passwordHash);
  if (!valid) {
    const nextAttempts = admin.failedLoginAttempts + 1;
    const lockedUntil =
      nextAttempts >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCKOUT_MS) : null;
    await updateAdminLoginFailure(admin.id, nextAttempts, lockedUntil);
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "AUTH_LOGIN_FAILED",
      resourceType: "AUTH",
      ipAddress,
      userAgent,
      metadata: { attempts: nextAttempts, locked: Boolean(lockedUntil) },
    });
    return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
  }

  await resetAdminLoginState(admin.id);
  await issueAdminSession(admin.id, request);
  await recordAuditLog({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "AUTH_LOGIN_SUCCESS",
    resourceType: "AUTH",
    ipAddress,
    userAgent,
  });

  return NextResponse.json({
    user: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    },
  });
}
