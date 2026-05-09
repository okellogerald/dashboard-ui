import { NextResponse } from "next/server";
import { z } from "zod";

import { WalletService } from "@/domains/wallet/service";
import { withAuth } from "@/domains/auth/session";

const statementRangeSchema = z.object({
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const GET = withAuth(async (session, request, context) => {
  const { accountNo } = await context.params;
  const url = new URL(request.url);
  const parsed = statementRangeSchema.safeParse({
    endDate: url.searchParams.get("endDate"),
    startDate: url.searchParams.get("startDate"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid wallet statement date range." },
      { status: 400 },
    );
  }

  try {
    const statement = await WalletService.fetchWalletStatement(
      session.token,
      accountNo,
      parsed.data,
    );

    return NextResponse.json(statement);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load wallet statement.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
