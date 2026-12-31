import { spawn } from "node:child_process";

/**
 * Starts the production build with its own settings, for tests that need to read
 * the log or see the server stop. The caller must stop it with server.kill().
 *
 * @param port A port that no other test uses.
 * @param settings Environment variables. They win over .env.local.
 */
export function startApp(port: number, settings: Record<string, string>) {
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    env: { ...process.env, NODE_ENV: "production", ...settings },
  });
  let log = "";
  server.stdout.on("data", (text) => (log += text));
  server.stderr.on("data", (text) => (log += text));
  return { server, readLog: () => log };
}
