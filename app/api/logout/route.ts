import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/isSameOrigin";
import { clearSessionCookie } from "@/lib/sessionCookie";

/**
 * POST /api/logout. Removes the session cookie and tells the browser to delete
 * everything PayTrace stored. It works without a session, so it is safe to repeat.
 *
 * The token itself stays valid in FastAPI until it expires, because FastAPI has
 * no address to cancel it yet.
 *
 * @param request Needs no body. Its Origin must be our own site.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "forbidden_origin" }, { status: 403 });
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  response.headers.set("Clear-Site-Data", '"cache", "storage"');
  return response;
}
