import { NextResponse } from "next/server";

import { WalletService } from "@/domains/wallet/service";
import { withAuth } from "@/domains/auth/session";

export const GET = withAuth(async (session, _request, context) => {
  const { accountNo } = await context.params;

  try {
    const balance = await WalletService.fetchWalletBalance(session.token, accountNo);

    return NextResponse.json(balance);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load wallet balance.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
