"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import { UserPreferences } from "@/lib/user-preferences";

export default function WalletsPage() {
  const router = useRouter();

  React.useEffect(() => {
    const tab = UserPreferences.getDefaultWalletTab();
    router.replace(`/wallets/${tab}`);
  }, [router]);

  return null;
}
