import { NextResponse } from "next/server";

import {
  AuthEndpointUnavailableError,
  AuthService,
} from "@/domains/auth/service";
import { resetPasswordSchema } from "@/domains/auth/types";
import { clearDashboardSession, withAuth } from "@/domains/auth/session";

export const POST = withAuth(async (session, request) => {
  const body = await request.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        errors: parsed.error.flatten().fieldErrors,
        message: "Invalid password reset details.",
      },
      { status: 400 },
    );
  }

  try {
    await AuthService.resetPassword(session.token, parsed.data);

    const response = NextResponse.json({ success: true });

    clearDashboardSession(response);

    return response;
  } catch (error) {
    console.log(error)
    if (error instanceof AuthEndpointUnavailableError) {
      return NextResponse.json({ message: error.message }, { status: 501 });
    }

    const message =
      error instanceof Error ? error.message : "Unable to reset password.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
