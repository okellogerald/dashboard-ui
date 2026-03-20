import { NextRequest, NextResponse } from "next/server";

import {
  clearDashboardSession,
  DASHBOARD_SESSION_COOKIE,
  getDashboardSession,
} from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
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
    dashboardUrl.pathname = "/wallets";
    dashboardUrl.search = "";

    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
