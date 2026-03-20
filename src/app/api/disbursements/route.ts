import { NextRequest, NextResponse } from "next/server";

import { fetchDisbursements } from "@/domains/disbursement/server";
import { PayoutQuery } from "@/lib/tembo-dashboard";
import { getDashboardSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const query = PayoutQuery.fromSearchParams(request.nextUrl.searchParams);
    const disbursements = await fetchDisbursements(session.token, query);

    return NextResponse.json(disbursements);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load disbursements.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
