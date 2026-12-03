import type { NextRequest } from "next/server";

/**
 * Verifies same-origin request provenance for state-changing HTTP methods
 * (POST, PUT, PATCH, DELETE) to mitigate Cross-Site Request Forgery (CSRF).
 */
export function verifyCsrfOrigin(request: NextRequest | Request): { ok: boolean; reason?: string } {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return { ok: true };
  }

  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && !["same-origin", "same-site", "none"].includes(secFetchSite)) {
    return { ok: false, reason: "Cross-site request blocked by Fetch Metadata policy." };
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const expectedAppUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (origin) {
    try {
      const originUrl = new URL(origin);
      const allowedHosts = new Set<string>();
      if (host) allowedHosts.add(host.toLowerCase());
      if (expectedAppUrl) {
        allowedHosts.add(new URL(expectedAppUrl).host.toLowerCase());
      }

      if (!allowedHosts.has(originUrl.host.toLowerCase())) {
        return { ok: false, reason: "Invalid request Origin header." };
      }
    } catch {
      return { ok: false, reason: "Malformed Origin header." };
    }
  }

  return { ok: true };
}
