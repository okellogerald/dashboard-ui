import { redirect } from "next/navigation";

/** Back-compat: the wallets list moved to /balances. */
export default function LegacyWalletsPage() {
  redirect("/balances");
}
