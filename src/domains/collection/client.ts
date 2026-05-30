import { api } from "@/shared/lib/api";
import { downloadReport } from "@/shared/lib/report-download";
import {
  Collection as CollectionModel,
  TransactionSummary as TransactionSummaryModel,
} from "@temboplus/tembo-dashboard";
import type {
  Collection,
  CollectionQuery,
  PaginationDTO,
  TransactionSummary,
} from "@temboplus/tembo-dashboard";
import type { ReportDownloadResult } from "@temboplus/reports-client";

type CollectionJson = ReturnType<Collection["toJSON"]>;
type TransactionSummaryJson = ReturnType<TransactionSummary["toJSON"]>;
type CollectionListResponse = {
  collections: CollectionJson[];
  pagination: PaginationDTO;
};

function reviveSummary(summary: TransactionSummaryJson) {
  const model = TransactionSummaryModel.fromJSON(summary);

  if (!model) {
    throw new Error("Invalid collection summary received.");
  }

  return model;
}

export const CollectionClient = {
  async fetchCollections(query: CollectionQuery) {
    const response = await api.get<CollectionListResponse>(
      `/api/collections?${query.toSearchParams().toString()}`,
    );

    return {
      collections: CollectionModel.createManyFromJson(response.collections),
      pagination: response.pagination,
    };
  },

  async fetchCollectionStats() {
    const response = await api.get<TransactionSummaryJson>("/api/collections/stats");

    return reviveSummary(response);
  },

  async downloadCollectionHistory(query: CollectionQuery, timezone: string) {
    // Split the query into the fields the backend DTO owns (wallet scope,
    // date range, fileFormat) and the rest (SDK filters bag).
    const { accountNo, walletId, startDate, endDate, ...filters } =
      query.toFilters();

    const report = await api.post<ReportDownloadResult>(
      "/api/collections/download-history",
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
