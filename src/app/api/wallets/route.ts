import { NextResponse } from "next/server";

import { fetchAllWallets } from "@/domains/wallet/server";
import { getDashboardSession } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  
  console.log("token: ", session.token)

  try {
    const wallets = await fetchAllWallets(session.token);

    return NextResponse.json(wallets);
  } catch (error) {
    console.log(error)
    const message =
      error instanceof Error ? error.message : "Failed to load wallets.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
