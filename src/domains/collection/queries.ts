"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import * as CollectionClient from "@/domains/collection/client";
import { UnauthorizedError } from "@/lib/api";
import type { CollectionQuery } from "@/lib/tembo-dashboard";

export const collectionQueryKeys = {
  all: ["collections"] as const,
  detail: (collectionId: string) =>
    [...collectionQueryKeys.all, "detail", collectionId] as const,
  list: (queryString: string) =>
    [...collectionQueryKeys.all, "list", queryString] as const,
  stats: () => [...collectionQueryKeys.all, "stats"] as const,
};

export const CollectionQueries = {
  useFetchCollections(query: CollectionQuery | null, options?: { enabled?: boolean }) {
    return useQuery({
      enabled: Boolean(query) && options?.enabled !== false,
      queryFn: () => CollectionClient.fetchCollections(query!),
      queryKey: query
        ? collectionQueryKeys.list(query.toQueryString())
        : [...collectionQueryKeys.all, "list", "idle"] as const,
    });
  },

  useFetchCollection(
    collectionId: string | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(collectionId) && options?.enabled !== false,
      queryFn: () => CollectionClient.fetchCollection(collectionId!),
      queryKey: collectionId
        ? collectionQueryKeys.detail(collectionId)
        : [...collectionQueryKeys.all, "detail", "idle"] as const,
    });
  },

  useFetchCollectionStats(options?: { enabled?: boolean }) {
    return useQuery({
      enabled: options?.enabled !== false,
      queryFn: CollectionClient.fetchCollectionStats,
      queryKey: collectionQueryKeys.stats(),
      staleTime: 60_000,
    });
  },

  useDownloadHistory() {
    return useMutation({
      mutationFn: (query: CollectionQuery) =>
        CollectionClient.downloadCollectionHistory(query),
      onError: (error) => {
        if (error instanceof UnauthorizedError) {
          return;
        }

        toast.error(error.message || "Collection history download failed.");
      },
    });
  },
};
