import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** Browser storage can be read by any script and stays after signing out. */
const NO_STORAGE = "Browser storage must not hold PayTrace data. See SECURITY.md.";
const NO_HTML = "Show text as plain text, never as HTML. See SECURITY.md.";

/** Lint rules: the Next.js and TypeScript sets, then the rules from SECURITY.md that lint can check. */
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The same files as the Next.js set, which provides the "react" rules.
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      "react/no-danger": "error",
      "react/jsx-no-target-blank": "error",
      "react/jsx-no-script-url": "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-script-url": "error",
    },
  },
  {
    // Tests are left out, because they read storage to prove it is empty.
    ignores: ["tests/**"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "localStorage", message: NO_STORAGE },
        { name: "sessionStorage", message: NO_STORAGE },
        { name: "indexedDB", message: NO_STORAGE },
      ],
      "no-restricted-properties": [
        "error",
        { property: "localStorage", message: NO_STORAGE },
        { property: "sessionStorage", message: NO_STORAGE },
        { property: "innerHTML", message: NO_HTML },
        { property: "outerHTML", message: NO_HTML },
        { property: "insertAdjacentHTML", message: NO_HTML },
        { object: "document", property: "write", message: NO_HTML },
        { property: "dangerouslySetInnerHTML", message: NO_HTML },
      ],
    },
  },
  {
    // Server code may contact only FastAPI, and only through callFastApi.
    files: ["app/**", "config/**", "lib/**", "features/*/server/**", "proxy.ts", "instrumentation.ts"],
    ignores: ["lib/callFastApi.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "Use callFastApi or getPrivate. See SECURITY.md." },
        { name: "localStorage", message: NO_STORAGE },
        { name: "sessionStorage", message: NO_STORAGE },
        { name: "indexedDB", message: NO_STORAGE },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "test-results/**", "playwright-report/**"]),
]);
