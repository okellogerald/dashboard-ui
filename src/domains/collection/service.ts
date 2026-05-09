import { getApiBaseUrl } from "@/shared/lib/env";
import { CollectionRepository } from "@temboplus/tembo-dashboard";
import type { CollectionQuery } from "@temboplus/tembo-dashboard";

const repo = (token: string) =>
  new CollectionRepository({ root: getApiBaseUrl(), token });

export const CollectionService = {
  async fetchCollections(
    token: string,
    query?: CollectionQuery | URLSearchParams,
  ) {
    return repo(token).getCollections(query);
  },

  async fetchCollectionStats(token: string) {
    return repo(token).getCollectionStats();
  },
};
