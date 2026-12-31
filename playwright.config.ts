import { defineConfig, devices } from "@playwright/test";
import { TEST_PROXY_SECRET } from "./tests/support/proxySecret";

/**
 * Browser tests against the production build on this computer, with a made-up
 * FastAPI. The addresses are fixed, so the tests can never reach a real server.
 * Run "npm run build" first, or use "npm test", which does.
 */
const APP_PORT = 3199;
const API_PORT = 8199;

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  // Never retry: a security test that fails only sometimes is still a failure.
  retries: 0,
  // "github" shows each failure on the page of the run, so nobody has to search the log.
  reporter: process.env.CI ? [["list"], ["github"], ["html", { open: "never" }]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${APP_PORT}`,
    // GitHub installs Playwright's own browser. Locally the installed Chrome is used.
    channel: process.env.CI ? undefined : "chrome",
  },
  webServer: [
    {
      command: `node tests/support/mockFastApi.cjs ${API_PORT}`,
      url: `http://127.0.0.1:${API_PORT}/ready`,
      reuseExistingServer: false,
    },
    {
      command: `npx next start -p ${APP_PORT}`,
      url: `http://localhost:${APP_PORT}/login`,
      reuseExistingServer: false,
      // These win over .env.local, where mock mode is often on.
      env: {
        API_URL: `http://127.0.0.1:${API_PORT}`,
        MOCK_AUTH: "false",
        ALLOW_SAMPLE_DATA: "true",
        FRONTEND_PROXY_SECRET: TEST_PROXY_SECRET,
      },
    },
  ],
});
