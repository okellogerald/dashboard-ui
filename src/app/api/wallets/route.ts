import { NextResponse } from "next/server";
import { withAuth } from "@/domains/auth/session";
import { WalletService } from "@/domains/wallet/service";

export const GET = withAuth(async (session) => {
  try {
    // Unsupported upstream wallet types (e.g. "XPRESS WALLET") are already
    // skipped by the SDK when building Wallet models.
    const wallets = await WalletService.fetchAllWallets(session.token);

    return NextResponse.json(wallets);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load wallets.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
