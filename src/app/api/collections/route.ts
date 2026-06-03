import { CollectionQuery } from "@temboplus/tembo-dashboard";
import { NextResponse } from "next/server";
import { withAuth } from "@/domains/auth/session";
import { CollectionService } from "@/domains/collection/service";

export const GET = withAuth(async (session, request) => {
  try {
    const url = new URL(request.url);
    const query = CollectionQuery.fromSearchParams(url.searchParams);
    const collections = await CollectionService.fetchCollections(session.token, query);

    return NextResponse.json(collections);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load collections.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
