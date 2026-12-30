/* eslint-disable @typescript-eslint/no-require-imports -- Node loads this file before anything else, so it cannot use import. */

/**
 * Lets Node's own test runner load this project's TypeScript, so no test package
 * is needed. Used by "npm run test:unit". It changes three things:
 *
 * - .ts and .tsx files are compiled by the TypeScript package when loaded.
 * - "@/..." points to the project folder, as in tsconfig.json.
 * - CSS Modules return the class name itself, and "server-only" does nothing.
 */
const { readFileSync } = require("node:fs");
const Module = require("node:module");
const { join } = require("node:path");
const ts = require("typescript");

const ROOT = join(__dirname, "..", "..");
const EMPTY = join(__dirname, "empty.cjs");

const resolveFilename = Module._resolveFilename;
/** Finds the file for an import, after applying the "@/" and "server-only" rules. */
Module._resolveFilename = function (request, ...rest) {
  if (request === "server-only") return EMPTY;
  const path = request.startsWith("@/") ? join(ROOT, request.slice(2)) : request;
  return resolveFilename.call(this, path, ...rest);
};

/** Compiles one TypeScript file and runs it. */
function loadTypeScript(module, filename) {
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
}
require.extensions[".ts"] = loadTypeScript;
require.extensions[".tsx"] = loadTypeScript;

/** Stands in for a CSS Module: styles.card is "card". */
require.extensions[".css"] = (module) => {
  module.exports = { __esModule: true, default: new Proxy({}, { get: (_, name) => String(name) }) };
};
