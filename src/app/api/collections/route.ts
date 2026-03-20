import { NextRequest, NextResponse } from "next/server";

import { fetchCollections } from "@/domains/collection/server";
import { CollectionQuery } from "@/lib/tembo-dashboard";
import { getDashboardSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const query = CollectionQuery.fromSearchParams(request.nextUrl.searchParams);
    const collections = await fetchCollections(session.token, query);

    return NextResponse.json(collections);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load collections.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
