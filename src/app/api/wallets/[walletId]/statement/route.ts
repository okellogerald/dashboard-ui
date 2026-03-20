import { NextResponse } from "next/server";
import { z } from "zod";

import { fetchWalletStatement } from "@/domains/wallet/server";
import { getDashboardSession } from "@/lib/auth";

const statementRangeSchema = z.object({
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ walletId: string }> },
) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { walletId } = await context.params;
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
    const statement = await fetchWalletStatement(
      session.token,
      walletId,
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
}
