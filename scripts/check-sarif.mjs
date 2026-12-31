/**
 * Fails if CodeQL found a high or critical security problem. CodeQL itself only
 * writes a report and would let the build pass.
 *
 *   node scripts/check-sarif.mjs <folder with .sarif files>
 *
 * A finding without a score counts as high, so nothing is missed.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** From this score on, GitHub calls a problem "high". The highest is 10. */
const HIGH = 7;

const folder = process.argv[2] ?? "";
const files = folder ? readdirSync(folder).filter((name) => name.endsWith(".sarif")) : [];
if (files.length === 0) {
  console.error("Stopped: there is no CodeQL report, so the code was not checked.");
  process.exit(1);
}

let highCount = 0;
for (const run of files.flatMap((name) => JSON.parse(readFileSync(join(folder, name), "utf8")).runs)) {
  const parts = [run.tool.driver, ...(run.tool.extensions ?? [])];
  const scores = new Map(
    parts.flatMap(({ rules = [] }) => rules.map((rule) => [rule.id, rule.properties?.["security-severity"]])),
  );
  for (const result of run.results ?? []) {
    const id = result.ruleId ?? result.rule?.id;
    const score = Number(scores.get(id) ?? HIGH);
    const place = result.locations?.[0]?.physicalLocation;
    const isHigh = !(score < HIGH);
    if (isHigh) highCount += 1;
    console.log(
      `${isHigh ? "HIGH" : "note"} ${id} ${place?.artifactLocation?.uri}:${place?.region?.startLine} ${result.message?.text}`,
    );
  }
}

if (highCount > 0) {
  console.error(`Stopped: CodeQL found ${highCount} high-risk problem(s).`);
  process.exit(1);
}
console.log("Code scan passed.");
