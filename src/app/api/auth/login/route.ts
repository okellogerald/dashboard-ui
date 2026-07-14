import { NextResponse } from "next/server";

import { AuthService } from "@/domains/auth/service";
import { buildDashboardSession, setDashboardSession } from "@/domains/auth/session";
import { loginSchema } from "@/domains/auth/types";

function getErrorStatusCode(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    typeof error.statusCode === "number"
  ) {
    return error.statusCode;
  }

  return null;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        errors: parsed.error.flatten().fieldErrors,
        message: "Invalid login details.",
      },
      { status: 400 },
    );
  }

  try {
    const { token, user } = await AuthService.authenticateUser(parsed.data);
    const response = NextResponse.json({
      user: {
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    await setDashboardSession(
      response,
      buildDashboardSession({
        token,
        user: {
          email: user.email,
          name: user.name,
          role: user.role,
        },
      }),
    );

    return response;
  } catch (error) {
    const statusCode = getErrorStatusCode(error);

    if (statusCode === 401 || statusCode === 403) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    const message = error instanceof Error ? error.message : "Unable to sign in.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
