import { NextResponse } from "next/server";

import { fetchDisbursement } from "@/domains/disbursement/server";
import { getDashboardSession } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ disbursementId: string }> },
) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { disbursementId } = await context.params;

  try {
    const disbursement = await fetchDisbursement(
      session.token,
      disbursementId,
    );

    return NextResponse.json(disbursement);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load disbursement.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
