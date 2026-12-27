// Compiles registry/<category>/<slug>.{tsx,json} into:
//   src/generated/registry.json   metadata and default values (no source)
//   src/generated/sources.json    TSX source and transpiled ESM, server-side only
//   src/generated/loaders.ts      slug -> dynamic import, used by the preview frame
//   public/r/<slug>.json          shadcn-compatible items for `npx shadcn add <url>`
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRY = path.join(ROOT, "registry");
const OUT = path.join(ROOT, "src/generated");
const PUBLIC = path.join(ROOT, "public/r");

const CATEGORIES = ["components", "blocks", "backgrounds", "motion", "typography", "experimental", "templates"];
const TECH = ["css", "react", "motion", "canvas", "webgl", "three", "svg"];
const EFFECTS = ["hover", "cursor", "scroll", "drag", "ambient", "entrance", "press", "3d", "none"];
const CONTROL_TYPES = ["color", "range", "text", "select", "boolean"];
const GROUPS = ["content", "color", "type", "layout", "surface", "motion"];

const pkg = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));
const problems = [];

const pascal = (slug) => slug.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());

/** Reads the literal defaults out of `export function Name({ prop = literal, ... }: Props)`. */
export function readDefaults(source, name) {
  const start = source.indexOf(`export function ${name}({`);
  if (start < 0) return null;
  const end = source.indexOf(`\n}: `, start);
  const head = source.slice(start, end);
  const defaults = {};
  for (const [, key, raw] of head.matchAll(/^ {2}(\w+) = ("(?:[^"\\]|\\.)*"|-?[\d.]+|true|false),$/gm)) {
    defaults[key] = JSON.parse(raw);
  }
  return defaults;
}

const items = [];
const sources = {};

for (const category of CATEGORIES) {
  const dir = path.join(REGISTRY, category);
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const slug = file.replace(/\.json$/, "");
    const fail = (message) => problems.push(`${category}/${slug}: ${message}`);
    const meta = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
    const source = readFileSync(path.join(dir, `${slug}.tsx`), "utf8").replace(/\r\n/g, "\n");
    const component = pascal(slug);
    const defaults = readDefaults(source, component);

    if (!defaults) fail(`must export function ${component}({ ... }: ${component}Props)`);
    for (const key of ["name", "description", "kind"]) if (!meta[key]) fail(`missing "${key}"`);
    for (const t of meta.tech ?? []) if (!TECH.includes(t)) fail(`unknown tech "${t}"`);
    for (const e of meta.effects ?? []) if (!EFFECTS.includes(e)) fail(`unknown effect "${e}"`);
    if (!meta.tech?.length || !meta.effects?.length || !meta.tags?.length) fail("needs tech, effects and tags");

    const controls = (meta.controls ?? []).map((control) => {
      const value = defaults?.[control.prop];
      if (value === undefined) fail(`control "${control.prop}" has no literal default in the signature`);
      if (!CONTROL_TYPES.includes(control.type)) fail(`control "${control.prop}" has unknown type`);
      if (!GROUPS.includes(control.group)) fail(`control "${control.prop}" has unknown group`);
      if (control.type === "color" && !/^#[0-9a-f]{6}$/i.test(value ?? "")) fail(`"${control.prop}" must be #rrggbb`);
      if (control.type === "range" && !(value >= control.min && value <= control.max)) fail(`"${control.prop}" default is out of range`);
      if (control.type === "select" && !control.options?.includes(value)) fail(`"${control.prop}" default is not an option`);
      return { label: control.prop, ...control, default: value };
    });
    if (controls.length < 3) fail("needs at least three controls");

    // Dependencies come from the imports, so the install command cannot drift from the code.
    const imports = [...source.matchAll(/^import .*?from "([^"]+)";$/gm)].map((m) => m[1]);
    const dependencies = [
      ...new Set(
        imports
          .filter((i) => i !== "react" && !i.startsWith("react-dom"))
          .map((i) => i.split("/").slice(0, i.startsWith("@") ? 2 : 1).join("/")),
      ),
    ];
    for (const d of dependencies) if (!pkg.dependencies[d]) fail(`imports ${d}, which is not a dependency`);
    if (imports.some((i) => i.startsWith(".") || i.startsWith("@/"))) fail("must not import project files");
    if (meta.static && /\buse[A-Z]\w*\(|\bon[A-Z]\w+=\{/.test(source)) fail("is marked static but uses hooks or handlers");

    const versions = Object.fromEntries(dependencies.map((d) => [d, pkg.dependencies[d]]));
    const { controls: _c, ...rest } = meta;
    items.push({
      slug,
      component,
      category,
      featured: false,
      static: false,
      stage: "light",
      layout: "center",
      license: "MIT",
      credits: [],
      ...rest,
      frameworks: meta.static ? ["react", "html"] : ["react"],
      dependencies: versions,
      controls,
      lines: source.trimEnd().split("\n").length,
    });

    const js = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
    }).outputText.replace(/^"use client";\n/, "");
    sources[slug] = { tsx: source, js };
  }
}

const seen = new Set();
for (const { slug } of items) {
  if (seen.has(slug)) problems.push(`duplicate slug ${slug}`);
  seen.add(slug);
}
if (problems.length) {
  console.error(`Registry has ${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
rmSync(PUBLIC, { recursive: true, force: true });
mkdirSync(PUBLIC, { recursive: true });

writeFileSync(path.join(OUT, "registry.json"), JSON.stringify(items));
writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(sources));
writeFileSync(path.join(OUT, "licence.json"), JSON.stringify({ text: readFileSync(path.join(ROOT, "LICENSE"), "utf8") }));
writeFileSync(
  path.join(OUT, "loaders.ts"),
  `// Generated by scripts/build-registry.mjs. Do not edit.\nimport type { ComponentType } from "react";\n\ntype Loader = () => Promise<ComponentType<Record<string, unknown>>>;\n\nexport const loaders: Record<string, Loader> = {\n${items
    .map((i) => `  "${i.slug}": () => import("@registry/${i.category}/${i.slug}").then((m) => m.${i.component} as never),`)
    .join("\n")}\n};\n`,
);

const toRegistryItem = (i) => ({
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: i.slug,
  type: i.category === "blocks" || i.category === "templates" ? "registry:block" : "registry:component",
  title: i.name,
  description: i.description,
  dependencies: Object.keys(i.dependencies),
  files: [
    {
      path: `registry/${i.category}/${i.slug}.tsx`,
      type: "registry:component",
      target: `components/k57forge/${i.slug}.tsx`,
      content: sources[i.slug].tsx,
    },
  ],
});
for (const i of items) writeFileSync(path.join(PUBLIC, `${i.slug}.json`), JSON.stringify(toRegistryItem(i), null, 2));
writeFileSync(
  path.join(PUBLIC, "registry.json"),
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "k57forge",
      homepage: "https://github.com/MinhPhuongK57/K57Forge",
      items: items.map((i) => {
        const item = toRegistryItem(i);
        delete item.$schema;
        for (const f of item.files) delete f.content;
        return item;
      }),
    },
    null,
    2,
  ),
);

const counts = CATEGORIES.map((c) => `${c} ${items.filter((i) => i.category === c).length}`).join(", ");
console.log(`Registry: ${items.length} items (${counts})`);
