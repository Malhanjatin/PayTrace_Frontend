/**
 * Stops passwords, API keys and tokens from reaching git.
 *
 *   node scripts/check-secrets.mjs --staged   what is about to be committed (pre-commit hook)
 *   node scripts/check-secrets.mjs --push     every commit about to be pushed (pre-push hook)
 *   node scripts/check-secrets.mjs            all files and the whole history
 *
 * It prints where a secret is, never the secret itself. If something is safe,
 * such as a made-up example, put "secret-scan: allow" in a comment on that line.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename } from "node:path";

const ALLOW_MARK = "secret-scan: allow";

/** Files that must never be committed, whatever is in them. */
const FORBIDDEN_FILES = [
  { pattern: /^\.env(?!\.example$)/i, reason: "Environment file. Only .env.example belongs in git." },
  { pattern: /\.(pem|key|p12|pfx|jks|keystore)$/i, reason: "Private key or certificate store." },
  { pattern: /^id_(rsa|dsa|ecdsa|ed25519)$/i, reason: "SSH private key." },
  { pattern: /^(credentials|service[-_]?account.*|client_secret.*)\.json$/i, reason: "Cloud credentials file." },
  { pattern: /^\.(netrc|pgpass|htpasswd)$/i, reason: "Stored passwords." },
];

/** Keys with a known shape. These are checked in every file. */
const KNOWN_KEYS = [
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["AWS access key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["GitHub token", /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})/],
  ["GitLab token", /\bglpat-[\w-]{20,}/],
  ["npm token", /\bnpm_[A-Za-z0-9]{36}\b/],
  ["Slack token", /\bxox[abeoprs]-[\w-]{10,}/],
  ["Slack webhook", /\/services\/T\w+\/B\w+\/\w+/],
  ["Google API key", /\bAIza[\w-]{35}/],
  ["Stripe key", /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}/],
  ["Webhook signing secret", /\bwhsec_[A-Za-z0-9+/=]{16,}/],
  ["Razorpay key", /\brzp_(?:live|test)_[A-Za-z0-9]{14,}/],
  ["Anthropic or OpenAI key", /\bsk-(?:ant-|proj-|svcacct-)?[\w-]{20,}/],
  ["SendGrid key", /\bSG\.[\w-]{16,}\.[\w-]{16,}/],
  ["Login token (JWT)", /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/],
  ["Password inside a URL", /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@"'`<>{}$]+:[^\s:/@"'`<>{}$]{3,}@/i],
  // Next.js copies every NEXT_PUBLIC_ value into browser code.
  ["Secret exposed to the browser", /\bNEXT_PUBLIC_\w*(?:SECRET|TOKEN|PASSWORD|PRIVATE)/],
];

const SECRET_NAME = String.raw`[\w-]*(?:passw(?:or)?d|secret|token|api[_-]?key|access[_-]?key|private[_-]?key)[\w-]*`;

/** A value written next to a name that sounds secret. The value is captured. */
const NAMED_SECRETS = [
  // A name, then ":" or "=", then a value in any kind of quotes
  new RegExp(`${SECRET_NAME}["']?\\s*[:=]\\s*["'\`]([^"'\`\\s]{8,})["'\`]`, "i"),
  // NAME=value without quotes, as in environment files and shell scripts
  /^\s*(?:export\s+)?[A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|KEY)[A-Z0-9_]*=([^\s"'`$<]{8,})/,
];

/** Values that only mark where a real one goes, or that code works out, such as `id-${number}`. */
const PLACEHOLDER = /^(?:<.*>|.*\$\{.*|x{6,}|\*{6,}|\.{3,}|your[-_].*|change[-_]?me.*|example.*|placeholder.*)$/i;

/** Runs git and returns its output as text. */
function git(...args) {
  return execFileSync("git", ["-c", "core.quotePath=false", ...args], {
    encoding: "utf8",
    maxBuffer: 1024 ** 3,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

/** Reads NAME=value lines from an environment file and returns the values. */
function readEnvValues(file) {
  return readFileSync(file, "utf8")
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*(?:export\s+)?\w+\s*=\s*(.*?)\s*$/)?.[1]?.replace(/^(["'])(.*)\1$/, "$2"))
    .filter(Boolean);
}

/**
 * Returns the real values in this computer's own .env files, so a secret of any
 * shape is recognised if it is pasted somewhere else. Short values and values
 * that are also in .env.example are left out, because they are not secret.
 */
function readLocalSecrets() {
  const shared = new Set(existsSync(".env.example") ? readEnvValues(".env.example") : []);
  return readdirSync(".")
    .filter((name) => /^\.env/.test(name) && name !== ".env.example" && statSync(name).isFile())
    .flatMap(readEnvValues)
    .filter((value) => value.length >= 8 && !shared.has(value));
}

const localSecrets = readLocalSecrets();

/** Returns why a line looks like it holds a secret, or null when it is fine. */
function findSecret(line) {
  if (line.includes(ALLOW_MARK)) return null;
  if (localSecrets.some((value) => line.includes(value))) return "Value from your own .env file";

  const known = KNOWN_KEYS.find(([, pattern]) => pattern.test(line));
  if (known) return known[0];

  const isNamed = NAMED_SECRETS.some((pattern) => {
    const value = line.match(pattern)?.[1];
    return value !== undefined && !PLACEHOLDER.test(value);
  });
  return isNamed ? "Password, key or token written in the file" : null;
}

/** Returns why a file must not be committed, or null when it may be. */
function findForbiddenFile(path) {
  return FORBIDDEN_FILES.find(({ pattern }) => pattern.test(basename(path)))?.reason ?? null;
}

/**
 * Checks the lines added in a git diff. The output of "git log -p" also works.
 * Lines are counted from each "@@" header, so file content that looks like a
 * header cannot hide a secret.
 */
function checkDiff(diff) {
  const problems = [];
  let commit = "";
  let file = "";
  let lineNumber = 0;
  let oldLeft = 0;
  let newLeft = 0;

  for (const line of diff.split("\n")) {
    if (oldLeft > 0 || newLeft > 0) {
      if (line.startsWith("+")) {
        const reason = findSecret(line.slice(1));
        if (reason) problems.push(`${commit}${file}:${lineNumber}  ${reason}`);
        lineNumber += 1;
        newLeft -= 1;
      } else if (line.startsWith("-")) {
        oldLeft -= 1;
      }
      continue;
    }

    const hunk = line.match(/^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
    if (hunk) {
      oldLeft = Number(hunk[1] ?? 1);
      lineNumber = Number(hunk[2]);
      newLeft = Number(hunk[3] ?? 1);
    } else if (line.startsWith("+++ ")) {
      file = line.slice(4).replace(/^b\//, "").trimEnd();
    } else if (line.startsWith("commit ")) {
      commit = `${line.slice(7, 15)} `;
    }
  }
  return problems;
}

/** Checks file names from a list separated by NUL characters. */
function checkNames(list) {
  return [...new Set(list.split("\0"))].flatMap((entry) => {
    const path = entry.trim();
    const reason = path && findForbiddenFile(path);
    return reason ? [`${path}  ${reason}`] : [];
  });
}

/** The same diff format whatever the developer's own git settings are. */
const DIFF_FORMAT = ["--unified=0", "--no-color", "--no-ext-diff", "--no-textconv", "--src-prefix=a/", "--dst-prefix=b/"];

/** Checks what is about to be committed. */
function checkStaged() {
  return [
    ...checkNames(git("diff", "--cached", "--name-only", "--diff-filter=d", "-z")),
    ...checkDiff(git("diff", "--cached", ...DIFF_FORMAT)),
  ];
}

/**
 * Checks every commit in a range, not only the final files. A secret that was
 * added and later deleted can still be read in the history.
 */
function checkCommits(...range) {
  return [
    ...checkNames(git("log", "-m", "--format=", "--name-only", "--diff-filter=d", "-z", ...range)),
    ...checkDiff(git("log", "-m", "-p", "--format=commit %H", ...DIFF_FORMAT, ...range)),
  ];
}

/** Checks the commits git is about to push. Git lists the branches on standard input. */
function checkPush() {
  return readFileSync(0, "utf8")
    .split("\n")
    .filter(Boolean)
    .flatMap((line) => {
      const localCommit = line.split(" ")[1];
      const isDeletingBranch = /^0+$/.test(localCommit);
      return isDeletingBranch ? [] : checkCommits(localCommit, "--not", "--remotes");
    });
}

/**
 * Reads a file. A deleted file and a folder give an empty text, because git can
 * still list them. Any other problem stops the check, so no file is skipped quietly.
 */
function readTextFile(path) {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "EISDIR") return "";
    throw error;
  }
}

/** Checks every file that git tracks or could add, and the whole history. */
function checkEverything() {
  const list = git("ls-files", "--cached", "--others", "--exclude-standard", "-z");
  const problems = checkNames(list);
  for (const path of list.split("\0")) {
    if (!path) continue;
    readTextFile(path)
      .split("\n")
      .forEach((line, index) => {
        const reason = findSecret(line);
        if (reason) problems.push(`${path}:${index + 1}  ${reason}`);
      });
  }
  const hasCommits = git("rev-list", "--all", "--max-count=1").trim() !== "";
  return hasCommits ? [...problems, ...checkCommits("--all")] : problems;
}

const mode = process.argv[2];
const check = { "--staged": checkStaged, "--push": checkPush }[mode] ?? checkEverything;
const problems = [...new Set(check())];

if (problems.length > 0) {
  console.error(`\nStopped: this looks like it contains a secret.\n\n  ${problems.join("\n  ")}\n
What to do:
  - Move the value to .env.local, which git ignores, and read it from there.
  - If it was already committed, treat it as leaked: make a new key and cancel the old one.
  - If it is not a real secret, add "${ALLOW_MARK}" in a comment on that line.\n`);
  process.exit(1);
}
console.log("Secret check passed.");
