import { NextResponse } from "next/server";

import { fetchDisbursementStats } from "@/domains/disbursement/server";
import { getDashboardSession } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await fetchDisbursementStats(session.token);

    return NextResponse.json(summary);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load disbursement summary.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
