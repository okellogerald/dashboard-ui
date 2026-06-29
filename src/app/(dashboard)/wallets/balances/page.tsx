import { redirect } from "next/navigation";

export default function LegacyWalletBalancesPage() {
  redirect("/wallets");
}
