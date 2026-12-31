import { defineConfig } from "@playwright/test";
import base from "./playwright.config";
import { TEST_PROXY_SECRET } from "./tests/support/proxySecret";

/**
 * Runs the browser tests against the Docker image, so what is tested is exactly
 * what gets published. Build it first with "npm run docker:build".
 *
 * The container gets the same limits as in compose.yml.
 */
const APP_PORT = 3196;
const API_PORT = 8196;
/** On GitHub's Linux machines a container cannot reach 127.0.0.1 of the computer. */
const API_HOST = process.env.CI ? "0.0.0.0" : "127.0.0.1";

export default defineConfig({
  ...base,
  testDir: "tests",
  // The other browser tests start "next start" themselves, which the image does not have.
  testMatch: [
    "e2e/dashboard.spec.ts",
    "e2e/dashboardContent.spec.ts",
    "e2e/marketing.spec.ts",
    "e2e/requests.spec.ts",
    "e2e/session.spec.ts",
    "image/*.spec.ts",
  ],
  use: { ...base.use, baseURL: `http://localhost:${APP_PORT}` },
  webServer: [
    {
      command: `node tests/support/mockFastApi.cjs ${API_PORT} ${API_HOST}`,
      url: `http://127.0.0.1:${API_PORT}/ready`,
      reuseExistingServer: false,
    },
    {
      command: [
        `docker run --rm -p 127.0.0.1:${APP_PORT}:3000 --add-host host.docker.internal:host-gateway`,
        "--read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges:true",
        "-e API_URL -e MOCK_AUTH -e ALLOW_SAMPLE_DATA -e FRONTEND_PROXY_SECRET paytrace-frontend",
      ].join(" "),
      url: `http://localhost:${APP_PORT}/login`,
      reuseExistingServer: false,
      // Docker passes this signal on. Without it the container would keep running.
      gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
      env: {
        API_URL: `http://host.docker.internal:${API_PORT}`,
        MOCK_AUTH: "false",
        ALLOW_SAMPLE_DATA: "true",
        FRONTEND_PROXY_SECRET: TEST_PROXY_SECRET,
      },
    },
  ],
});
