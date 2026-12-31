/** Makes sure that a failed or doubtful build cannot reach production. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, test } from "node:test";

const WORKFLOWS = ".github/workflows";
const COMMIT = "a".repeat(40);
const DIGEST = `sha256:${"b".repeat(64)}`;
const folder = mkdtempSync(join(tmpdir(), "paytrace-pipeline-"));
after(() => rmSync(folder, { recursive: true }));

/** Writes a small program that stands in for a real one, such as gh. */
function writeFake(name: string, script: string) {
  writeFileSync(join(folder, name), `#!/usr/bin/env bash\n${script}`);
  chmodSync(join(folder, name), 0o755);
}
// Each answer comes from a variable. The text FAIL makes the command fail.
writeFake(
  "gh",
  `case "$*" in
    "api "*environments*) answer="$ENVIRONMENT" ;;
    "api "*compare*) answer="$POSITION" ;;
    "api "*checks.yml/runs*head_sha=${COMMIT}*status=success*) answer="$PASSED" ;;
    "attestation verify oci://ghcr.io/owner/app@${DIGEST} "*--signer-workflow*--source-digest\\ ${COMMIT}*) answer="$SIGNATURE" ;;
    *) answer=FAIL ;;
  esac
  [ "$answer" != FAIL ] && echo "$answer"`,
);
writeFake("docker", `[ "$IMAGE_DIGEST" != FAIL ] && echo "$IMAGE_DIGEST"`);

const PROTECTED = {
  protection_rules: [{ type: "required_reviewers", reviewers: [{}] }],
  deployment_branch_policy: { protected_branches: true },
};
const GOOD = {
  COMMIT,
  GITHUB_REF: "refs/heads/main",
  GITHUB_REPOSITORY: "Owner/App",
  ENVIRONMENT: JSON.stringify(PROTECTED),
  POSITION: "ahead",
  PASSED: "1",
  IMAGE_DIGEST: DIGEST,
  SIGNATURE: "verified",
};

/** Runs check-release.sh with the good answers, except the ones given. */
function checkRelease(changes: Partial<typeof GOOD>) {
  const env = { ...process.env, ...GOOD, ...changes, PATH: `${folder}${delimiter}${process.env.PATH}` };
  return spawnSync("bash", ["scripts/check-release.sh"], { env, encoding: "utf8" });
}

test("a release with everything in order gets the exact image", () => {
  const { status, stdout } = checkRelease({});
  assert.equal(status, 0);
  assert.equal(stdout, `image=ghcr.io/owner/app@${DIGEST}\n`);
});

const REFUSED: [string, Partial<typeof GOOD>][] = [
  ["the checks failed", { PASSED: "0" }],
  ["the checks cannot be read", { PASSED: "FAIL" }],
  ["the commit is not on main", { POSITION: "diverged" }],
  ["the commit is unknown", { POSITION: "FAIL" }],
  ["the commit id is short", { COMMIT: "abc1234" }],
  ["the commit id is a command", { COMMIT: "$(touch hacked)" }],
  ["the workflow comes from another branch", { GITHUB_REF: "refs/heads/other" }],
  ["there is no image", { IMAGE_DIGEST: "FAIL" }],
  ["the digest is not valid", { IMAGE_DIGEST: "sha256:123" }],
  ["the signature is wrong", { SIGNATURE: "FAIL" }],
  ["the environment is missing", { ENVIRONMENT: "FAIL" }],
  ["nobody has to approve", { ENVIRONMENT: JSON.stringify({ ...PROTECTED, protection_rules: [] }) }],
  ["any branch may deploy", { ENVIRONMENT: JSON.stringify({ ...PROTECTED, deployment_branch_policy: null }) }],
];
for (const [reason, changes] of REFUSED) {
  test(`a release is refused when ${reason}`, () => {
    const { status, stdout, stderr } = checkRelease(changes);
    assert.equal(status, 1);
    assert.equal(stdout, "");
    assert.match(stderr, /REFUSED/);
  });
}

/** Runs check-sarif.mjs on a report with one finding of this score, or on no report. */
function checkReport(score?: string, hasFinding = true) {
  const reports = mkdtempSync(join(folder, "sarif-"));
  if (score !== undefined) {
    const rules = [{ id: "x", properties: score ? { "security-severity": score } : {} }];
    const results = hasFinding ? [{ ruleId: "x", message: { text: "found" } }] : [];
    const report = { runs: [{ tool: { driver: {}, extensions: [{ rules }] }, results }] };
    writeFileSync(join(reports, "a.sarif"), JSON.stringify(report));
  }
  return spawnSync(process.execPath, ["scripts/check-sarif.mjs", reports]).status;
}

test("the code scan fails for high risk, no score and no report", () => {
  assert.equal(checkReport("7.0"), 1);
  assert.equal(checkReport("9.8"), 1);
  assert.equal(checkReport(""), 1);
  assert.equal(checkReport(), 1);
  assert.equal(checkReport("5.0"), 0);
  assert.equal(checkReport("9.8", false), 0);
});

/** Returns the text of one job in checks.yml. */
function readJob(name: string): string {
  const text = readFileSync(`${WORKFLOWS}/checks.yml`, "utf8");
  return text.split(/^(?= {2}[\w-]+:$)/m).find((part) => part.startsWith(`  ${name}:`)) ?? "";
}

test("publishing waits for the gate, and the gate for every other job", () => {
  const text = readFileSync(`${WORKFLOWS}/checks.yml`, "utf8");
  const jobs = [...text.slice(text.indexOf("\njobs:")).matchAll(/^ {2}([\w-]+):$/gm)].map((match) => match[1]);
  const others = jobs.filter((name) => name !== "gate" && name !== "publish");
  assert.ok(others.length >= 4);
  assert.match(readJob("gate"), /if: always\(\)/);
  assert.deepEqual(readJob("gate").match(/needs: \[(.*)\]/)?.[1]?.split(", ").sort(), others.sort());
  assert.match(readJob("publish"), /needs: \[gate\]/);
  assert.match(readJob("publish"), /if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'/);
  // always() here would publish after a failure.
  assert.doesNotMatch(readJob("publish"), /always\(\)|!cancelled\(\)|failure\(\)/);
});

for (const file of readdirSync(WORKFLOWS)) {
  test(`${file} is safe`, () => {
    const text = readFileSync(`${WORKFLOWS}/${file}`, "utf8");
    // Gives code from strangers access to the repository's rights.
    assert.doesNotMatch(text, /pull_request_target|workflow_run/);
    for (const [, action] of text.matchAll(/uses: (\S+)/g)) assert.match(action ?? "", /@[0-9a-f]{40}$/);
    assert.match(text, /^permissions:\n {2}contents: read$/m);
    assert.doesNotMatch(text, /\|\| true$/m);
    if (file !== "release.yml") assert.doesNotMatch(text, /(create|tag|push)\b.*:production/);
  });
}
