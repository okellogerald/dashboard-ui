import { NextResponse } from "next/server";
import { z } from "zod";

import { TransferService } from "@/domains/transfer/service";
import { withAuth } from "@/domains/auth/session";

const transferBodySchema = z.object({
  amount: z.number().int().positive("Amount must be a positive integer."),
  description: z.string().min(1, "Description is required."),
  from: z.string().min(1, "Source wallet is required."),
  to: z.string().min(1, "Destination wallet is required."),
});

export const POST = withAuth(async (session, request) => {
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
    console.log("data: ", parsed.data)
    const result = await TransferService.executeTransfer(session.token, parsed.data);

    return NextResponse.json(result);
  } catch (error) {
    console.log("error: ", error)
    const message =
      error instanceof Error ? error.message : "Transfer failed.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
