import { NextResponse } from "next/server";

import { CollectionService } from "@/domains/collection/service";
import { withAuth } from "@/domains/auth/session";

export const GET = withAuth(async (session) => {
  try {
    const summary = await CollectionService.fetchCollectionStats(session.token);

    return NextResponse.json(summary);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load collection summary.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
