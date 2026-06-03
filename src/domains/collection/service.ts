import type { CollectionQuery } from "@temboplus/tembo-dashboard";
import { CollectionRepository } from "@temboplus/tembo-dashboard";
import { getApiBaseUrl } from "@/shared/lib/env";

const repo = (token: string) => new CollectionRepository({ root: getApiBaseUrl(), token });

export const CollectionService = {
  async fetchCollections(token: string, query?: CollectionQuery | URLSearchParams) {
    return repo(token).getCollections(query);
  },

  async fetchCollectionStats(token: string) {
    return repo(token).getCollectionStats();
  },
};
