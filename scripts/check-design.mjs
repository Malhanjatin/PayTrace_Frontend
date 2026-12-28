/**
 * Checks that every page and component follows DESIGN.md. Runs as part of
 * "npm run lint" and fails with the file and line of each problem.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const FOLDERS = ["app", "components", "features"];

/** The one file that may contain colours and font names. */
const TOKENS = join("app", "globals.css");

/** What to look for, in which files, and what to tell the developer. */
const RULES = [
  {
    files: /\.(css|tsx)$/,
    pattern: /#[0-9a-f]{3,8}\b(?=[\s;,)"'`])|\b(rgb|hsl|hwb|lab|lch|oklab|oklch)a?\(/i,
    message: "Use a colour variable from app/globals.css.",
  },
  {
    files: /\.css$/,
    pattern: /:[^;]*\b(white|black|red|orange|green|blue|purple|gr[ae]y)\b(?!-)[^;]*;/i,
    ignore: /var\([^)]*\)/g,
    message: "Use a colour variable from app/globals.css.",
  },
  {
    files: /\.css$/,
    pattern: /font-family:(?!\s*var\(--font-)/,
    message: "Use var(--font-sans) or var(--font-serif).",
  },
  { files: /\.css$/, pattern: /!important/, message: "Do not use !important." },
  { files: /\.tsx$/, pattern: /\sstyle=/, message: "Use a CSS Module, not an inline style." },
];

/** Replaces comments with spaces but keeps line breaks, so line numbers stay right. */
function withoutComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, (comment) => comment.replace(/[^\n]/g, " "));
}

/** Returns one line of text for every rule broken in a file. */
function checkFile(file) {
  const rules = RULES.filter((rule) => rule.files.test(file));
  return withoutComments(readFileSync(file, "utf8"))
    .split("\n")
    .flatMap((line, index) =>
      rules
        .filter(({ pattern, ignore }) => pattern.test(ignore ? line.replace(ignore, "") : line))
        .map((rule) => `${file}:${index + 1}  ${rule.message}`),
    );
}

const problems = FOLDERS.flatMap((folder) =>
  readdirSync(folder, { recursive: true }).map((name) => join(folder, name)),
)
  .filter((file) => /\.(css|tsx)$/.test(file) && file !== TOKENS)
  .flatMap(checkFile);

if (problems.length > 0) {
  console.error(`Design check failed. See DESIGN.md.\n${problems.join("\n")}`);
  process.exit(1);
}
console.log("Design check passed.");
