import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { expect, test } from "@playwright/test";
import { createMockFastApi } from "../support/mockFastApi.cjs";
import { TEST_PROXY_SECRET } from "../support/proxySecret";
import { startApp } from "../support/startApp";
import { PASSWORD } from "./helpers";

const PATHS = ["/dashboard", "/payments", "/investigations", "/investigations/ORD-10245", "/mapping", "/connection"];
const WARNING = "ALLOW_SAMPLE_DATA is on";

for (const [index, allowed] of ["false", "true"].entries()) {
  test(`production with ALLOW_SAMPLE_DATA=${allowed}`, async () => {
    const { server: api } = createMockFastApi();
    api.listen(0, "127.0.0.1");
    await once(api, "listening");
    const app = `http://localhost:${3193 + index}`;
    const { server, readLog } = startApp(3193 + index, {
      API_URL: `http://127.0.0.1:${(api.address() as AddressInfo).port}`,
      MOCK_AUTH: "false",
      FRONTEND_PROXY_SECRET: TEST_PROXY_SECRET,
      ALLOW_SAMPLE_DATA: allowed,
    });
    try {
      await expect
        .poll(() => fetch(`${app}/login`).then(({ status }) => status, () => 0), { timeout: 15_000 })
        .toBe(200);
      const login = await fetch(`${app}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: app },
        body: JSON.stringify({ email: "admin@shop-a.test", password: PASSWORD }),
      });
      const headers = { Cookie: login.headers.get("set-cookie")?.split(";")[0] ?? "" };
      for (const path of PATHS) {
        const page = await (await fetch(app + path, { headers })).text();
        expect(page.includes("No data connected yet"), path).toBe(allowed === "false");
        expect(/Sample data|₹|never updated/.test(page), path).toBe(allowed === "true");
      }
      expect(readLog().includes(WARNING)).toBe(allowed === "true");
    } finally {
      server.kill();
      api.close();
    }
  });
}
