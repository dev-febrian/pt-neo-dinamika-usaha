import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  createDbSession,
  findActiveSessionWithUser,
  revokeDbSession,
} from "@/lib/data-store";
import { getClientIp } from "@/lib/security/rate-limit";
import type { AdminRole, AdminUserDTO } from "@/lib/types";

export const SESSION_COOKIE_NAME = "ndu_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET;
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set to at least 32 characters in production.");
  }
  // Stable dev-only ephemeral secret bound to process memory
  const g = globalThis as unknown as { __nduDevSessionSecret?: string };
  if (!g.__nduDevSessionSecret) {
    g.__nduDevSessionSecret = crypto.randomBytes(32).toString("hex");
  }
  return g.__nduDevSessionSecret;
}

function signToken(rawToken: string): string {
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("base64url");
  return `${rawToken}.${sig}`;
}

function verifySignedToken(cookieValue: string): string | null {
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [rawToken, providedSig] = parts;
  if (!rawToken || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return null;
  if (!crypto.timingSafeEqual(a, b)) return null;

  return rawToken;
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function issueAdminSession(
  userId: string,
  request: NextRequest | Request
): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await createDbSession({
    tokenHash,
    userId,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent")?.slice(0, 240) ?? "unknown",
    expiresAt,
  });

  const signed = signToken(rawToken);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return signed;
}

export async function getCurrentAdminSession(): Promise<AdminUserDTO | null> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!cookieValue) return null;

  const rawToken = verifySignedToken(cookieValue);
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const active = await findActiveSessionWithUser(tokenHash);
  if (!active) return null;

  return {
    id: active.user.id,
    email: active.user.email,
    name: active.user.name,
    role: active.user.role,
    isActive: active.user.isActive,
    lastLoginAt: active.user.lastLoginAt ? active.user.lastLoginAt.toISOString() : null,
  };
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (cookieValue) {
    const rawToken = verifySignedToken(cookieValue);
    if (rawToken) {
      await revokeDbSession(hashSessionToken(rawToken));
    }
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function requireAdminRole(
  allowedRoles?: AdminRole[]
): Promise<{ ok: true; user: AdminUserDTO } | { ok: false; status: 401 | 403; message: string }> {
  const user = await getCurrentAdminSession();
  if (!user) {
    return { ok: false, status: 401, message: "Authentication required." };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { ok: false, status: 403, message: "Insufficient permissions for this action." };
  }
  return { ok: true, user };
}
