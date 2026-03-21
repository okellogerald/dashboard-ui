import { createCollectionRepository } from "@/lib/tembo-dashboard-server";
import type { CollectionQuery } from "@/lib/tembo-dashboard";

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
