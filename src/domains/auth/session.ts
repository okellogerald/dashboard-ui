import type { USER_ROLE } from "@temboplus/tembo-dashboard";
import { NextResponse } from "next/server";
import { z } from "zod";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export const DASHBOARD_SESSION_COOKIE = "tembo_dashboard_session";
export const DASHBOARD_SESSION_MAX_AGE = 60 * 60 * 2;

// Role values mirror the SDK's USER_ROLE enum. Declared inline (with a
// type-only cast) so this module — which the edge proxy imports — never
// pulls the SDK's runtime code into the middleware bundle.
const userRoleSchema = z
  .enum(["ReadOnly", "Admin", "Initiator", "Approver"])
  .transform((value) => value as USER_ROLE);

const dashboardSessionSchema = z.object({
  expiresAt: z.string(),
  issuedAt: z.string(),
  token: z.string().min(1),
  user: z.object({
    email: z.email().min(1),
    name: z.string().min(1),
    role: userRoleSchema,
  }),
});

export type DashboardSessionUser = z.infer<typeof dashboardSessionSchema.shape.user>;
export type DashboardSession = z.infer<typeof dashboardSessionSchema>;

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET?.trim();

  if (!secret) {
    throw new Error("SESSION_SECRET is required for dashboard sessions.");
  }

  return secret;
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const binary = atob(`${normalized}${padding}`);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

async function getSigningKey() {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(getSessionSecret()),
    { hash: "SHA-256", name: "HMAC" },
    false,
    ["sign"],
  );
}

async function signSessionPayload(payload: string) {
  const key = await getSigningKey();
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));

  return toBase64Url(new Uint8Array(signature));
}

function getCookieValue(request: Request, name: string) {
  const cookieHeader = request.headers.get("cookie");

  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";").map((value) => value.trim());

  for (const cookie of cookies) {
    const separatorIndex = cookie.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const cookieName = cookie.slice(0, separatorIndex);

    if (cookieName !== name) {
      continue;
    }

    return decodeURIComponent(cookie.slice(separatorIndex + 1));
  }

  return null;
}

export function buildDashboardSession(input: {
  token: string;
  user: DashboardSessionUser;
}): DashboardSession {
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + DASHBOARD_SESSION_MAX_AGE * 1000);

  return {
    expiresAt: expiresAt.toISOString(),
    issuedAt: issuedAt.toISOString(),
    token: input.token,
    user: input.user,
  };
}

export async function createDashboardSessionValue(session: DashboardSession) {
  const payload = toBase64Url(encoder.encode(JSON.stringify(session)));
  const signature = await signSessionPayload(payload);

  return `${payload}.${signature}`;
}

export async function readDashboardSessionValue(value: string) {
  const [payload, signature] = value.split(".");

  if (!payload || !signature) {
    return null;
  }

  const expectedSignature = await signSessionPayload(payload);

  if (expectedSignature !== signature) {
    return null;
  }

  try {
    const session = dashboardSessionSchema.parse(
      JSON.parse(decoder.decode(fromBase64Url(payload))),
    );

    if (Number.isNaN(Date.parse(session.expiresAt))) {
      return null;
    }

    if (Date.parse(session.expiresAt) <= Date.now()) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function getDashboardSession(request: Request) {
  const value = getCookieValue(request, DASHBOARD_SESSION_COOKIE);

  if (!value) {
    return null;
  }

  return readDashboardSessionValue(value);
}

export async function getDashboardApiToken(request: Request) {
  const session = await getDashboardSession(request);

  return session?.token ?? null;
}

export async function getDashboardSessionUser(request: Request) {
  const session = await getDashboardSession(request);

  return session?.user ?? null;
}

export async function isDashboardRequestAuthorized(request: Request) {
  return Boolean(await getDashboardSession(request));
}

export async function setDashboardSession(response: NextResponse, session: DashboardSession) {
  response.cookies.set({
    httpOnly: true,
    maxAge: DASHBOARD_SESSION_MAX_AGE,
    name: DASHBOARD_SESSION_COOKIE,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    value: await createDashboardSessionValue(session),
  });
}

/**
 * Wraps an API route handler with session authentication.
 *
 * Checks for a valid dashboard session before calling the handler.
 * If no session exists, returns a 401 JSON response immediately.
 * The handler receives the authenticated session as its first argument,
 * followed by the original request and optional route context.
 *
 * Usage:
 * ```ts
 * export const GET = withAuth(async (session, request, context) => {
 *   const data = await SomeService.fetch(session.token);
 *   return NextResponse.json(data);
 * });
 * ```
 */
export function withAuth<
  C extends { params: Promise<Record<string, string>> } = {
    params: Promise<Record<string, string>>;
  },
>(handler: (session: DashboardSession, request: Request, context: C) => Promise<NextResponse>) {
  return async (request: Request, context: C) => {
    const session = await getDashboardSession(request);

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    return handler(session, request, context);
  };
}

export function clearDashboardSession(response: NextResponse) {
  response.cookies.set({
    httpOnly: true,
    maxAge: 0,
    name: DASHBOARD_SESSION_COOKIE,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    value: "",
  });
}
