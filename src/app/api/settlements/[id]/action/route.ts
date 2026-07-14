import { SETTLEMENT_ACTION } from "@temboplus/tembo-dashboard";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/domains/auth/session";
import { SettlementService } from "@/domains/settlement/service";

const actionSettlementBodySchema = z.object({
  status: z.enum(SETTLEMENT_ACTION),
});

export const POST = withAuth(async (session, request, context) => {
  const { id } = await context.params;

  if (!id) {
    return NextResponse.json({ message: "Settlement id is required." }, { status: 400 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = actionSettlementBodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: "Action must be either APPROVED or REJECTED." },
      { status: 400 },
    );
  }

  try {
    const result = await SettlementService.actionSettlement(session.token, id, parsed.data.status);

    return NextResponse.json({
      settlement: result.settlement?.toJSON(),
      status: result.status,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update settlement.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
