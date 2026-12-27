// Proves that exported components work without K57Forge: installs every published registry file into
// a fresh Vite project, type-checks it in strict mode, builds it, and renders each item in a browser.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const v = (name) => pkg.dependencies[name] ?? pkg.devDependencies[name];
const files = readdirSync("public/r").filter((f) => f !== "registry.json").map((f) => JSON.parse(readFileSync(`public/r/${f}`, "utf8")));
const registry = JSON.parse(readFileSync("src/generated/registry.json", "utf8"));
const dir = mkdtempSync(path.join(tmpdir(), "k57forge-exports-"));
const write = (name, text) => {
  const to = path.join(dir, name);
  mkdirSync(path.dirname(to), { recursive: true });
  writeFileSync(to, text);
};
const run = (command) => {
  const result = spawnSync(command, { cwd: dir, shell: true, encoding: "utf8" });
  if (result.status) throw new Error(`${command} failed\n${result.stdout}\n${result.stderr}`);
};

const dependencies = Object.fromEntries([...new Set(["react", "react-dom", ...files.flatMap((f) => f.dependencies)])].map((d) => [d, v(d)]));
const tools = ["tailwindcss", "typescript", "@types/react", "@types/react-dom", "@types/three"];
write("package.json", JSON.stringify({ private: true, type: "module", dependencies, devDependencies: { vite: "^8", "@tailwindcss/vite": v("tailwindcss"), ...Object.fromEntries(tools.map((t) => [t, v(t)])) } }));
write("tsconfig.json", JSON.stringify({ compilerOptions: { strict: true, target: "ES2022", module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", lib: ["ES2023", "DOM", "DOM.Iterable"], skipLibCheck: true, noEmit: true, types: ["vite/client"] }, include: ["src"] }));
write("vite.config.js", `import tailwind from "@tailwindcss/vite";\nexport default { plugins: [tailwind()], logLevel: "error" };\n`);
write("index.html", `<!doctype html><html lang="en"><head><link rel="icon" href="data:," /></head><body><div id="root" style="height:100vh"></div><script type="module" src="/src/main.tsx"></script></body></html>`);
write("src/style.css", `@import "tailwindcss";\n`);
for (const f of files) write(`src/${f.files[0].target}`, f.files[0].content);
const entries = registry.map((i) => `  "${i.slug}": () => import("./components/k57forge/${i.slug}").then((m) => m.${i.component}),`).join("\n");
write(
  "src/main.tsx",
  `import { createElement, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
const all: Record<string, () => Promise<ComponentType>> = {
${entries}
};
all[location.hash.slice(1)]().then((C) => createRoot(document.getElementById("root")!).render(createElement(C)));
`,
);

const base = "http://localhost:4179";
let server;
let browser;
try {
  run("npm install --no-audit --no-fund --prefer-offline --loglevel=error");
  run("npx tsc");
  run("npx vite build");
  server = spawn("npx vite preview --port 4179 --strictPort", { cwd: dir, shell: true, stdio: "ignore", detached: process.platform !== "win32" });
  for (let i = 0; i < 80 && !(await fetch(base).catch(() => null)); i++) await new Promise((r) => setTimeout(r, 100));

  browser = await chromium.launch({ channel: process.env.PW_CHANNEL, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const queue = [...registry];
  const failures = [];
  const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.goto(`${base}/#${item.slug}`);
      await page.waitForFunction(() => document.querySelector("#root")?.childElementCount, null, { timeout: 10000 }).catch(() => errors.push("rendered nothing"));
      await page.waitForTimeout(400);
      if (errors.length) failures.push(`${item.slug}: ${errors.join(" | ")}`);
      await page.close();
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  if (failures.length) throw new Error(failures.join("\n"));
  console.log(`All ${registry.length} exported items type-check, build and render in an independent project.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
  if (server) {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(server.pid), "/t", "/f"]);
    else process.kill(-server.pid);
  }
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
