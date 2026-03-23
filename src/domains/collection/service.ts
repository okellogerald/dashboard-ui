import { getApiBaseUrl } from "@/lib/env";
import { CollectionRepository } from "@/lib/tembo-dashboard";
import type { CollectionQuery } from "@/lib/tembo-dashboard";

export const CollectionService = {
  async fetchCollections(
    token: string,
    query?: CollectionQuery | URLSearchParams,
  ) {
    return new CollectionRepository({ root: getApiBaseUrl(), token }).getCollections(query);
  },

  async fetchCollectionStats(token: string) {
    return new CollectionRepository({ root: getApiBaseUrl(), token }).getCollectionStats();
  },
};
