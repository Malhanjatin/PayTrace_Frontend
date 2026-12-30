import type { IncomingHttpHeaders, Server } from "node:http";

/** Types for mockFastApi.cjs. */
export function createMockFastApi(): {
  server: Server;
  requests: { method: string; url: string; headers: IncomingHttpHeaders }[];
};
