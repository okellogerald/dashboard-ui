import { APIError } from "@temboplus/tembo-dashboard";
import { NextResponse } from "next/server";
import { withAuth } from "@/domains/auth/session";
import { SettlementService } from "@/domains/settlement/service";

export const GET = withAuth(async (session, _request, context) => {
  const { id } = await context.params;

  if (!id) {
    return NextResponse.json({ message: "Settlement id is required." }, { status: 400 });
  }

  try {
    const settlement = await SettlementService.fetchSettlement(session.token, id);

    return NextResponse.json(settlement.toJSON());
  } catch (error) {
    if (error instanceof APIError && error.statusCode === 404) {
      return NextResponse.json({ message: "Settlement not found." }, { status: 404 });
    }

    const message = error instanceof Error ? error.message : "Failed to load settlement.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
