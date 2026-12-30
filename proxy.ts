import { NextResponse, type NextRequest } from "next/server";
import { isSameOrigin } from "@/lib/isSameOrigin";

/** Methods that only read. All others change something and need an Origin check. */
const READ_METHODS = ["GET", "HEAD", "OPTIONS"];

/**
 * Builds the Content-Security-Policy, the list of what a page may load.
 *
 * Only scripts and styles that carry this request's nonce run, so an injected
 * one does not. Development needs looser rules: React uses eval for error
 * details, and Next.js adds styles and a live-reload connection.
 *
 * @param nonce Random text that is new for every request.
 */
function buildPolicy(nonce: string): string {
  const isDev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self'",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/**
 * Next.js runs this before every page and route handler. The file name and
 * function name are fixed by Next.js, which used to call this "middleware".
 *
 * 1. Refuse requests that change data unless they come from our own pages.
 * 2. Add the Content-Security-Policy. Next.js reads the nonce from the request
 *    copy and puts it on its own scripts.
 *
 * It does not check the session. Each private page does that with requireSession,
 * because a check here alone can be bypassed.
 */
export function proxy(request: NextRequest) {
  const policy = buildPolicy(btoa(crypto.randomUUID()));

  if (!READ_METHODS.includes(request.method) && !isSameOrigin(request)) {
    const refused = NextResponse.json({ error: "forbidden_origin" }, { status: 403 });
    refused.headers.set("Content-Security-Policy", policy);
    return refused;
  }

  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

/** Runs on everything except built files, which are the same for every visitor. */
export const config = { matcher: "/((?!_next/static/).*)" };
