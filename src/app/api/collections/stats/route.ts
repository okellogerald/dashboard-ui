import { NextResponse } from "next/server";
import { withAuth } from "@/domains/auth/session";
import { CollectionService } from "@/domains/collection/service";

export const GET = withAuth(async (session) => {
  try {
    const summary = await CollectionService.fetchCollectionStats(session.token);

    return NextResponse.json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load collection summary.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
