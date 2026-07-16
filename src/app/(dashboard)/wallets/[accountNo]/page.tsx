import { redirect } from "next/navigation";

/** Back-compat: wallet detail moved to /balances/[accountNo]. */
export default async function LegacyWalletDetailPage({
  params,
}: {
  params: Promise<{ accountNo: string }>;
}) {
  const { accountNo } = await params;

  redirect(`/balances/${encodeURIComponent(accountNo)}`);
}
