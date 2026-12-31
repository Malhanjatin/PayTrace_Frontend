import type { NextConfig } from "next";
import { PAGE_ADDRESS, SECTIONS } from "./features/marketing/content";

/**
 * Security headers for every response. The Content-Security-Policy is not here,
 * because it needs a new nonce for each request. proxy.ts adds it.
 */
const securityHeaders = [
  // Do not let the browser guess a file's type and run it as a script.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites never see our addresses, which can contain order numbers.
  { key: "Referrer-Policy", value: "same-origin" },
  // PayTrace uses none of these, so an injected script cannot either.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  // Always use HTTPS for the next year. Only in production, because localhost has no HTTPS.
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
    : []),
];

/** Next.js settings. */
const nextConfig: NextConfig = {
  // Only the Dockerfile sets this. "standalone" makes a small folder that runs without
  // node_modules, but "npm start" does not support it.
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
  // Do not tell visitors which framework the site runs on.
  poweredByHeader: false,
  // Source maps would let anyone read our original code.
  productionBrowserSourceMaps: false,
  /**
   * /about, /help and the other sections are parts of one page. These lead there, and the page then
   * shows the short address again. Only the addresses in our own list, so nothing else changes.
   */
  async redirects() {
    return SECTIONS.map(({ id }) => ({
      source: `/${id}`,
      destination: `${PAGE_ADDRESS}#${id}`,
      permanent: false,
    }));
  },
  /** Adds the headers above, and stops API responses from being stored anywhere. */
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
