import { NextResponse } from "next/server";

import { DisbursementService } from "@/domains/disbursement/service";
import { PayoutQuery } from "@temboplus/tembo-dashboard";
import { withAuth } from "@/domains/auth/session";

export const GET = withAuth(async (session, request) => {
  try {
    const url = new URL(request.url);
    const query = PayoutQuery.fromSearchParams(url.searchParams);
    const disbursements = await DisbursementService.fetchDisbursements(session.token, query);

    return NextResponse.json(disbursements);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load disbursements.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
