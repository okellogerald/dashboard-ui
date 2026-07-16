import { type NextRequest, NextResponse } from "next/server";

import {
  clearDashboardSession,
  DASHBOARD_SESSION_COOKIE,
  getDashboardSession,
} from "@/domains/auth/session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public assets must remain reachable before authentication so the login page
  // can load logos, favicons, and other static files.
  if (pathname.includes(".")) {
    return NextResponse.next();
  }

  const session = await getDashboardSession(request);
  const hasSessionCookie = request.cookies.has(DASHBOARD_SESSION_COOKIE);

  if (!session && pathname !== "/login") {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";

    const response = NextResponse.redirect(loginUrl);

    if (hasSessionCookie) {
      clearDashboardSession(response);
    }

    return response;
  }

  if (!session && pathname === "/login" && hasSessionCookie) {
    const response = NextResponse.next();

    clearDashboardSession(response);

    return response;
  }

  if (session && pathname === "/login") {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/balances";
    dashboardUrl.search = "";

    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|_telemetry|.*\\..*).*)"],
};
