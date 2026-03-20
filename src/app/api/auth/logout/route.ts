import { NextResponse } from "next/server";

import { clearDashboardSession } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ success: true });

  clearDashboardSession(response);

  return response;
}
