import type { Metadata } from "next";

import { DisbursementsView } from "@/views/disbursements";

export const metadata: Metadata = {
  title: "Disbursements",
};

export default function DisbursementsPage() {
  return <DisbursementsView />;
}
