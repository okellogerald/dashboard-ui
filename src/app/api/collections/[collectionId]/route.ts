import { NextResponse } from "next/server";

import { fetchCollection } from "@/domains/collection/server";
import { getDashboardSession } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ collectionId: string }> },
) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { collectionId } = await context.params;

  try {
    const collection = await fetchCollection(session.token, collectionId);

    return NextResponse.json(collection);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load collection.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
