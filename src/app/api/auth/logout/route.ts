import { NextResponse } from "next/server";

import { clearDashboardSession } from "@/domains/auth/session";

export async function POST() {
  const response = NextResponse.json({ success: true });

  clearDashboardSession(response);

  return response;
}
