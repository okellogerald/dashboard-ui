"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { CollectionClient } from "@/domains/collection/client";
import { UnauthorizedError } from "@/shared/lib/api";
import type { CollectionQuery } from "@temboplus/tembo-dashboard";

export const collectionQueryKeys = {
  all: ["collections"] as const,
  list: (walletId: string, queryString: string) =>
    [...collectionQueryKeys.all, "list", walletId, queryString] as const,
  stats: () => [...collectionQueryKeys.all, "stats"] as const,
};

export const CollectionQueries = {
  useFetchCollections(
    walletId: string | null,
    query: CollectionQuery | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(walletId && query) && options?.enabled !== false,
      queryFn: () => CollectionClient.fetchCollections(query!),
      queryKey:
        walletId && query
          ? collectionQueryKeys.list(walletId, query.toQueryString())
          : [...collectionQueryKeys.all, "list", "idle"] as const,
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
      mutationFn: ({
        query,
        timezone,
      }: {
        query: CollectionQuery;
        timezone: string;
      }) => CollectionClient.downloadCollectionHistory(query, timezone),
      onError: (error) => {
        if (error instanceof UnauthorizedError) {
          return;
        }

        toast.error(error.message || "Collection history download failed.");
      },
    });
  },
};
