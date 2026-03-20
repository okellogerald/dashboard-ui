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
import type { ReportDownloadResult } from "@/lib/frontend-core";

type PayoutJson = ReturnType<Payout["toJSON"]>;
type TransactionSummaryJson = ReturnType<TransactionSummary["toJSON"]>;
type DisbursementListResponse = {
  pagination: PaginationDTO;
  payouts: PayoutJson[];
};

function reviveDisbursement(disbursement: PayoutJson) {
  const model = PayoutModel.fromJSON(disbursement);

  if (!model) {
    throw new Error("Invalid disbursement data received.");
  }

  return model;
}

function reviveSummary(summary: TransactionSummaryJson) {
  const model = TransactionSummaryModel.fromJSON(summary);

  if (!model) {
    throw new Error("Invalid disbursement summary received.");
  }

  return model;
}

export async function fetchDisbursements(query: PayoutQuery) {
  const response = await api.get<DisbursementListResponse>(
    `/api/disbursements?${query.toSearchParams().toString()}`,
  );

  return {
    pagination: response.pagination,
    payouts: PayoutModel.createManyFromJson(response.payouts),
  };
}

export async function fetchDisbursement(disbursementId: string) {
  const response = await api.get<PayoutJson>(
    `/api/disbursements/${disbursementId}`,
  );

  return reviveDisbursement(response);
}

export async function fetchDisbursementStats() {
  const response = await api.get<TransactionSummaryJson>(
    "/api/disbursements/stats",
  );

  return reviveSummary(response);
}

export async function downloadDisbursementHistory(query: PayoutQuery) {
  const report = await api.get<ReportDownloadResult>(
    `/api/disbursements/download-history?${query.toSearchParams().toString()}`,
  );

  await downloadReport(report);
}
