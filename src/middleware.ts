import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "ndu_admin_session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Enforce non-empty signed cookie presence on protected admin routes (full cryptographic + DB validation happens server-side)
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    const cookieVal = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!cookieVal || !cookieVal.includes(".")) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();

  // Prevent browser/proxy caching of authenticated admin pages and API payloads
  if (pathname.startsWith("/admin") || pathname.startsWith("/api")) {
    response.headers.set("Cache-Control", "no-store, max-age=0");
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
