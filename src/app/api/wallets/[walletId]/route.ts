import { NextResponse } from "next/server";

import { WalletService } from "@/domains/wallet/service";
import { withAuth } from "@/lib/auth";

export const GET = withAuth(async (session, _request, context) => {
  const { walletId } = await context.params;

  try {
    const wallet = await WalletService.fetchWalletInfo(session.token, walletId);

    return NextResponse.json(wallet);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load wallet.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
