// Release gate. Fails if tracked files, or anything in the history, look private.
// Also scans the built site when .next exists.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
const problems = new Set();

const privatePaths =
  /(^|\/)(AGENTS|CLAUDE)(\.local)?\.md$|(^|\/)\.(agents|claude|codex|cursor|checkpoints|vercel)(\/|$)|(^|\/)\.mcp\.json$|(^|\/)\.env(?!\.example$)|\.(pem|key|p12|pfx)$|(^|\/)(node_modules|\.next)\//;
const secrets = [
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{40,}/],
  ["AWS key", /\bAKIA[0-9A-Z]{16}\b/],
  ["API key", /\bsk-[A-Za-z0-9_-]{24,}|\bAIza[0-9A-Za-z_-]{35}\b|\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ["npm token", /\bnpm_[A-Za-z0-9]{36}\b/],
  ["hard-coded secret", /\b(?:api[_-]?key|secret|passwd|access[_-]?token)\b["']?\s*[:=]\s*["'][A-Za-z0-9+/_-]{16,}["']/i],
  ["personal path", /\b[A-Za-z]:(?:\\\\?|\/)Users\b|\/(?:Users|home)\/(?!runner\b)[a-z][\w.-]+\/|\/[cd]\/Users\b/i],
  ["path of this checkout", new RegExp(process.cwd().split(/[\\/]/).filter(Boolean).map((part) => part.replace(/\W/g, "\\$&")).join("[\\\\/]+"), "i")],
  ["personal email", /\b[\w.+-]+@(?:gmail|outlook|hotmail|yahoo|icloud|proton)\.\w+/i],
];
const self = "scripts/check-privacy.mjs";

function scan(where, text) {
  for (const [name, pattern] of secrets) {
    const hit = text.match(pattern);
    if (hit) problems.add(`${where}: ${name} (${hit[0].slice(0, 12)}…)`);
  }
}
const asText = (buffer) => (buffer.subarray(0, 8000).includes(0) ? "" : buffer.toString("utf8"));

const tracked = git("ls-files", "-z").split("\0").filter(Boolean);
for (const file of tracked) {
  if (privatePaths.test(file)) problems.add(`${file}: private file is tracked`);
  if (file !== self && existsSync(file)) scan(file, asText(readFileSync(file)));
}

const commits = Number(git("rev-list", "--all", "--count"));
if (commits) {
  const names = git("log", "--all", "--name-only", "--format=").split("\n").filter(Boolean);
  for (const file of new Set(names)) if (privatePaths.test(file)) problems.add(`history: ${file} was committed`);
  const patches = git("log", "--all", "-p", "--format=%B", "--no-color", "--", ".", `:!${self}`, ":!package-lock.json");
  scan("history", patches);
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(js|css|html|json|txt|xml|svg|map)$/.test(entry.name)) scan(full, readFileSync(full, "utf8"));
  }
}
// What visitors can download. Server files in .next hold build machine paths and are never served.
const built = existsSync(".next/static");
for (const dir of [".next/static", "public"]) if (existsSync(dir)) walk(dir);

if (problems.size) {
  console.error(`Privacy check failed:\n  ${[...problems].join("\n  ")}`);
  process.exit(1);
}
console.log(`Privacy check passed: ${tracked.length} files, ${commits} commits${built ? ", built assets" : ""}.`);
