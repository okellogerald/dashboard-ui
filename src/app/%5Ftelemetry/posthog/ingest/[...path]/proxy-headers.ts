import { isIP } from "node:net";

const HOP_BY_HOP_REQUEST_HEADERS = new Set([
  "connection",
  "content-length",
  "cookie",
  "forwarded",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "x-forwarded-host",
  "x-forwarded-port",
  "x-forwarded-proto",
]);

const CLIENT_IP_REQUEST_HEADERS = [
  "x-forwarded-for",
  "x-real-ip",
  "cf-connecting-ip",
  "true-client-ip",
];

export function buildForwardHeaders(headers: Headers) {
  const nextHeaders = new Headers();

  for (const [key, value] of headers) {
    if (HOP_BY_HOP_REQUEST_HEADERS.has(key.toLowerCase())) continue;
    if (CLIENT_IP_REQUEST_HEADERS.includes(key.toLowerCase())) continue;
    nextHeaders.set(key, value);
  }

  const clientIp = getClientIp(headers);
  if (clientIp) {
    nextHeaders.set("x-forwarded-for", clientIp);
  }

  return nextHeaders;
}

function getClientIp(headers: Headers) {
  for (const header of CLIENT_IP_REQUEST_HEADERS) {
    const ip = firstIpFromHeader(headers.get(header));
    if (ip) return ip;
  }

  return undefined;
}

function firstIpFromHeader(value: string | null) {
  if (!value) return undefined;

  for (const part of value.split(",")) {
    const ip = normalizeIp(part);
    if (ip) return ip;
  }

  return undefined;
}

function normalizeIp(value: string) {
  const trimmed = value.trim();
  if (isIP(trimmed)) return trimmed;

  const bracketedIpv6 = trimmed.match(/^\[([^\]]+)\](?::\d+)?$/)?.[1];
  if (bracketedIpv6 && isIP(bracketedIpv6)) return bracketedIpv6;

  const ipv4WithPort = trimmed.match(/^(\d{1,3}(?:\.\d{1,3}){3})(?::\d+)?$/)?.[1];
  if (ipv4WithPort && isIP(ipv4WithPort)) return ipv4WithPort;

  return undefined;
}
