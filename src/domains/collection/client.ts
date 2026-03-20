import { api } from "@/lib/api";
import { downloadReport } from "@/lib/report-download";
import {
  CollectionModel,
  TransactionSummaryModel,
} from "@/lib/tembo-dashboard";
import type {
  Collection,
  CollectionQuery,
  PaginationDTO,
  TransactionSummary,
} from "@/lib/tembo-dashboard";
import type { ReportDownloadResult } from "@/lib/frontend-core";

type CollectionJson = ReturnType<Collection["toJSON"]>;
type TransactionSummaryJson = ReturnType<TransactionSummary["toJSON"]>;
type CollectionListResponse = {
  collections: CollectionJson[];
  pagination: PaginationDTO;
};

function reviveCollection(collection: CollectionJson) {
  const model = CollectionModel.fromJSON(collection);

  if (!model) {
    throw new Error("Invalid collection data received.");
  }

  return model;
}

function reviveSummary(summary: TransactionSummaryJson) {
  const model = TransactionSummaryModel.fromJSON(summary);

  if (!model) {
    throw new Error("Invalid collection summary received.");
  }

  return model;
}

export async function fetchCollections(query: CollectionQuery) {
  const response = await api.get<CollectionListResponse>(
    `/api/collections?${query.toSearchParams().toString()}`,
  );

  return {
    collections: CollectionModel.createManyFromJson(response.collections),
    pagination: response.pagination,
  };
}

export async function fetchCollection(collectionId: string) {
  const response = await api.get<CollectionJson>(`/api/collections/${collectionId}`);

  return reviveCollection(response);
}

export async function fetchCollectionStats() {
  const response = await api.get<TransactionSummaryJson>("/api/collections/stats");

  return reviveSummary(response);
}

export async function downloadCollectionHistory(query: CollectionQuery) {
  const report = await api.get<ReportDownloadResult>(
    `/api/collections/download-history?${query.toSearchParams().toString()}`,
  );

  await downloadReport(report);
}
