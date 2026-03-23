import { createCollectionRepository } from "@/lib/tembo-dashboard-server";
import type { CollectionQuery } from "@/lib/tembo-dashboard";

export const CollectionService = {
  async fetchCollections(
    token: string,
    query?: CollectionQuery | URLSearchParams,
  ) {
    return createCollectionRepository(token).getCollections(query);
  },

  async fetchCollectionStats(token: string) {
    return createCollectionRepository(token).getCollectionStats();
  },
};
