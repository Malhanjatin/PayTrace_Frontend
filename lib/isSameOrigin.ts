/**
 * Says whether a request was sent by a page of this site. Browsers add the Origin
 * header to every POST, and other websites cannot change it.
 *
 * A missing Origin is refused. The scheme is not compared, because behind a load
 * balancer this server sees http even when the visitor uses https.
 *
 * A load balancer must pass on the original Host header, or every login is refused.
 *
 * @param request The incoming request.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host.toLowerCase();
  } catch {
    // Browsers send the text "null" from sandboxed pages, which is not an address.
    return false;
  }
}
