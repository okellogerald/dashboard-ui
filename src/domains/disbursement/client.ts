import { api } from "@/lib/api";
import { downloadReport } from "@/lib/report-download";
import {
  PayoutModel,
  TransactionSummaryModel,
} from "@/lib/tembo-dashboard";
import type {
  PaginationDTO,
  Payout,
  PayoutQuery,
  TransactionSummary,
} from "@/lib/tembo-dashboard";
import type { ReportDownloadResult } from "@/lib/reports-client";

type PayoutJson = ReturnType<Payout["toJSON"]>;
type TransactionSummaryJson = ReturnType<TransactionSummary["toJSON"]>;
type DisbursementListResponse = {
  pagination: PaginationDTO;
  payouts: PayoutJson[];
};

function reviveSummary(summary: TransactionSummaryJson) {
  const model = TransactionSummaryModel.fromJSON(summary);

  if (!model) {
    throw new Error("Invalid disbursement summary received.");
  }

  return model;
}

export const DisbursementClient = {
  async fetchDisbursements(query: PayoutQuery) {
    const response = await api.get<DisbursementListResponse>(
      `/api/disbursements?${query.toSearchParams().toString()}`,
    );

    return {
      pagination: response.pagination,
      payouts: PayoutModel.createManyFromJson(response.payouts),
    };
  },

  async fetchDisbursementStats() {
    const response = await api.get<TransactionSummaryJson>(
      "/api/disbursements/stats",
    );

    return reviveSummary(response);
  },

  async downloadDisbursementHistory(query: PayoutQuery) {
    const report = await api.get<ReportDownloadResult>(
      `/api/disbursements/download-history?${query.toSearchParams().toString()}`,
    );

    await downloadReport(report);
  },
};
