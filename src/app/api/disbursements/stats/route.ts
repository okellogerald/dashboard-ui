import { NextResponse } from "next/server";
import { withAuth } from "@/domains/auth/session";
import { DisbursementService } from "@/domains/disbursement/service";

export const GET = withAuth(async (session) => {
  try {
    const summary = await DisbursementService.fetchDisbursementStats(session.token);

    return NextResponse.json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load disbursement summary.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
