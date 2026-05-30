import { api } from "@/shared/lib/api";
import { downloadReport } from "@/shared/lib/report-download";
import {
  Payout as PayoutModel,
  TransactionSummary as TransactionSummaryModel,
} from "@temboplus/tembo-dashboard";
import type {
  PaginationDTO,
  Payout,
  PayoutQuery,
  TransactionSummary,
} from "@temboplus/tembo-dashboard";
import type { ReportDownloadResult } from "@temboplus/reports-client";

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

  async downloadDisbursementHistory(query: PayoutQuery, timezone: string) {
    // Split the query into the fields the backend DTO owns (wallet scope,
    // date range, fileFormat) and the rest (SDK filters bag).
    const { accountNo, walletId, startDate, endDate, ...filters } =
      query.toFilters();

    const report = await api.post<ReportDownloadResult>(
      "/api/disbursements/download-history",
      {
        fileFormat: "excel",
        accountNo,
        walletId,
        startDate,
        endDate,
        timezone,
        filters,
      },
    );

    await downloadReport(report);
  },
};
