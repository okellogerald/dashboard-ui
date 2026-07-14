import type { Metadata } from "next";

import { SettlementsView } from "@/views/settlements";

export const metadata: Metadata = {
  title: "Settlements",
};

export default function SettlementsPage() {
  return <SettlementsView />;
}
