import { NextResponse } from "next/server";
import { z } from "zod";

import { executeTransfer } from "@/domains/transfer/server";
import { getDashboardSession } from "@/lib/auth";

const transferBodySchema = z.object({
  amount: z.number().int().positive("Amount must be a positive integer."),
  description: z.string().min(1, "Description is required."),
  from: z.string().min(1, "Source wallet is required."),
  to: z.string().min(1, "Destination wallet is required."),
});

export async function POST(request: Request) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const parsed = transferBodySchema.safeParse(body);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Validation failed.";

    return NextResponse.json({ message: firstError }, { status: 400 });
  }

  try {
    const result = await executeTransfer(session.token, parsed.data);

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Transfer failed.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
