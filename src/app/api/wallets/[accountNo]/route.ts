import { NextResponse } from "next/server";

import { WalletService } from "@/domains/wallet/service";
import { withAuth } from "@/domains/auth/session";

export const GET = withAuth(async (session, _request, context) => {
  const { accountNo } = await context.params;

  try {
    const wallet = await WalletService.fetchWalletInfo(session.token, accountNo);

    return NextResponse.json(wallet);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load wallet.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
