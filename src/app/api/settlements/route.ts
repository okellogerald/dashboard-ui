import { SETTLEMENT_STATUS, type SettlementFilters } from "@temboplus/tembo-dashboard";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/domains/auth/session";
import { SettlementService } from "@/domains/settlement/service";

const createSettlementBodySchema = z.object({
  accountNo: z.string().min(1, "Source wallet is required."),
  amount: z.number().int().positive("Amount must be a positive integer."),
  description: z.string().min(1, "Description is required."),
});

export const GET = withAuth(async (session, request) => {
  try {
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const filters: SettlementFilters = {};

    if (status && Object.values(SETTLEMENT_STATUS).includes(status as SETTLEMENT_STATUS)) {
      filters.status = status as SETTLEMENT_STATUS;
    }

    const settlements = await SettlementService.fetchSettlements(session.token, filters);

    return NextResponse.json(settlements.map((settlement) => settlement.toJSON()));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load settlements.";

    return NextResponse.json({ message }, { status: 502 });
  }
});

export const POST = withAuth(async (session, request) => {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createSettlementBodySchema.safeParse(body);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Validation failed.";

    return NextResponse.json({ message: firstError }, { status: 400 });
  }

  try {
    const result = await SettlementService.createSettlement(session.token, parsed.data);

    return NextResponse.json({
      settlement: result.settlement?.toJSON(),
      status: result.status,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create settlement.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
