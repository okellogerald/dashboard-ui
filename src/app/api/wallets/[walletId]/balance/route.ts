import { NextResponse } from "next/server";

import { fetchWalletBalance } from "@/domains/wallet/server";
import { getDashboardSession } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ walletId: string }> },
) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { walletId } = await context.params;

  try {
    const balance = await fetchWalletBalance(session.token, walletId);

    return NextResponse.json(balance);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load wallet balance.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
