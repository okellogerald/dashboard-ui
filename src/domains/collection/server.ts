import { CollectionRepository } from "@/lib/tembo-dashboard";
import { getApiBaseUrl } from "@/lib/env";
import type { CollectionQuery } from "@/lib/tembo-dashboard";

function createCollectionRepository(token: string) {
  return new CollectionRepository({
    root: getApiBaseUrl(),
    token,
  });
}

export async function fetchCollections(
  token: string,
  query?: CollectionQuery | URLSearchParams,
) {
  return createCollectionRepository(token).getCollections(query);
}

export async function fetchCollection(token: string, collectionId: string) {
  return createCollectionRepository(token).getCollection(collectionId);
}

export async function fetchCollectionStats(token: string) {
  return createCollectionRepository(token).getCollectionStats();
}
