import { NextResponse } from "next/server";

import { WalletService } from "@/domains/wallet/service";
import { withAuth } from "@/domains/auth/session";

export const GET = withAuth(async (session) => {
  try {
    const wallets = await WalletService.fetchAllWallets(session.token);

    return NextResponse.json(wallets.filter((e) => e.type !== "XPRESS WALLET"));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load wallets.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
