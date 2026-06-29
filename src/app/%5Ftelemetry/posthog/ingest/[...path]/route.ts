import { type NextRequest, NextResponse } from "next/server";

import { getPostHogProjectToken } from "@/shared/lib/env";

import { buildForwardHeaders } from "./proxy-headers";

const POSTHOG_API_HOST = "https://eu.i.posthog.com";
const POSTHOG_ASSETS_HOST = "https://eu-assets.i.posthog.com";

const RESPONSE_HEADERS = new Set([
  "cache-control",
  "content-type",
  "etag",
  "expires",
  "last-modified",
]);

type PostHogProxyContext = {
  params: Promise<{ path?: string[] }>;
};

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: PostHogProxyContext) {
  return proxyPostHog(request, context);
}

export async function HEAD(request: NextRequest, context: PostHogProxyContext) {
  return proxyPostHog(request, context);
}

export async function POST(request: NextRequest, context: PostHogProxyContext) {
  return proxyPostHog(request, context);
}

export function OPTIONS() {
  return silentPostHogResponse();
}

async function proxyPostHog(request: NextRequest, { params }: PostHogProxyContext) {
  const { path = [] } = await params;
  const isAssetRequest = isPostHogAssetPath(path);

  const destination = buildPostHogUrl(path, request.nextUrl.search, {
    isAssetRequest,
  });

  const projectToken = getPostHogProjectToken();
  if (!isAssetRequest && projectToken) {
    destination.searchParams.set("api_key", projectToken);
  }

  try {
    const response = await fetch(destination, {
      method: request.method,
      headers: buildForwardHeaders(request.headers),
      body: canForwardBody(request.method) ? await request.arrayBuffer() : undefined,
      cache: "no-store",
      redirect: "manual",
    });

    if (!response.ok) return silentPostHogResponse();

    return new NextResponse(response.body, {
      status: response.status,
      headers: buildResponseHeaders(response.headers),
    });
  } catch {
    return silentPostHogResponse();
  }
}

function isPostHogAssetPath(path: string[]) {
  return path[0] === "static" || path[0] === "array";
}

function buildPostHogUrl(
  path: string[],
  search: string,
  { isAssetRequest }: { isAssetRequest: boolean },
) {
  const host = isAssetRequest ? POSTHOG_ASSETS_HOST : POSTHOG_API_HOST;
  const encodedPath = path.map(encodeURIComponent).join("/");
  return new URL(`/${encodedPath}${search}`, host);
}

function buildResponseHeaders(headers: Headers) {
  const nextHeaders = new Headers();

  for (const [key, value] of headers) {
    if (!RESPONSE_HEADERS.has(key.toLowerCase())) continue;
    nextHeaders.set(key, value);
  }

  return nextHeaders;
}

function canForwardBody(method: string) {
  return method !== "GET" && method !== "HEAD";
}

function silentPostHogResponse() {
  return new NextResponse(null, { status: 204 });
}
