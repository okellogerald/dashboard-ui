import type { Metadata } from "next";

import { StatementsView } from "@/views/statements";

export const metadata: Metadata = {
  title: "Statements",
};

export default async function StatementsPage({
  searchParams,
}: {
  searchParams: Promise<{ wallet?: string }>;
}) {
  const { wallet } = await searchParams;

  return <StatementsView initialAccountNo={wallet ?? null} />;
}
