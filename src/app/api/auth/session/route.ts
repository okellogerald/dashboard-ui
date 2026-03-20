import { NextResponse } from "next/server";

import { clearDashboardSession, getDashboardSession } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getDashboardSession(request);

  if (!session) {
    const response = NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 },
    );

    clearDashboardSession(response);

    return response;
  }

  return NextResponse.json({ user: session.user });
}
