import type { Control, ItemSource, RegistryItem, Value, Values } from "./registry";

const LITERAL = String.raw`"(?:[^"\\]|\\.)*"|-?[\d.]+|true|false`;

/** Keeps only the values that differ from the defaults, clamped to what each control allows. */
export function changedValues(item: RegistryItem, values: Values): Values {
  const changed: Values = {};
  for (const control of item.controls) {
    const value = cleanValue(control, values[control.prop]);
    if (value !== control.default) changed[control.prop] = value;
  }
  return changed;
}

export function cleanValue(control: Control, value: unknown): Value {
  switch (control.type) {
    case "range": {
      const n = typeof value === "number" && Number.isFinite(value) ? value : (control.default as number);
      const decimals = String(control.step ?? 1).split(".")[1]?.length ?? 0;
      return Number(Math.min(control.max!, Math.max(control.min!, n)).toFixed(decimals));
    }
    case "color":
      return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : control.default;
    case "boolean":
      return typeof value === "boolean" ? value : control.default;
    case "select":
      return control.options!.includes(value as string) ? (value as string) : control.default;
    default:
      return typeof value === "string" ? value.slice(0, 400) : control.default;
  }
}

/**
 * Writes new defaults into the component's signature. The preview passes the same values as props,
 * so the exported file renders exactly what was on screen.
 */
export function applyValues(source: string, component: string, values: Values): string {
  const start = source.indexOf(`export function ${component}({`);
  if (start < 0) throw new Error(`${component} has no props signature`);
  const pending = new Map(Object.entries(values));
  const end = source.indexOf(") {", start);
  const head = source
    .slice(start, end)
    .replace(new RegExp(String.raw`(\w+) = (${LITERAL})|${LITERAL}`, "g"), (match, prop?: string) => {
      if (!prop || !pending.has(prop)) return match;
      const value = pending.get(prop)!;
      pending.delete(prop);
      return `${prop} = ${JSON.stringify(value)}`;
    });
  if (pending.size) throw new Error(`${component} has no default for ${[...pending.keys()].join(", ")}`);
  return source.slice(0, start) + head + source.slice(end);
}

export const reactSource = (item: RegistryItem, source: ItemSource, values: Values) =>
  applyValues(source.tsx, item.component, changedValues(item, values));

const attribute = (value: Value) =>
  typeof value === "string" ? (/["\\\n{}]/.test(value) ? `{${JSON.stringify(value)}}` : `"${value}"`) : `{${value}}`;

export function usageSource(item: RegistryItem, values: Values): string {
  const props = Object.entries(changedValues(item, values)).map(([k, v]) => `${k}=${attribute(v)}`);
  const tag =
    props.length === 0
      ? `<${item.component} />`
      : props.length < 3
        ? `<${item.component} ${props.join(" ")} />`
        : `<${item.component}\n      ${props.join("\n      ")}\n    />`;
  return `import { ${item.component} } from "@/components/k57forge/${item.slug}";\n\nexport default function Example() {\n  return (\n    ${tag}\n  );\n}\n`;
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const tokenControls = (item: RegistryItem) => item.controls.filter((c) => c.type === "color" || c.type === "range");

export function cssTokens(item: RegistryItem, values: Values): string {
  const lines = tokenControls(item).map((c) => {
    const unit = c.unit === "°" ? "deg" : c.unit === "×" || c.unit === "°C" ? "" : (c.unit ?? "");
    return `  --${item.slug}-${kebab(c.prop)}: ${values[c.prop]}${unit};`;
  });
  return `:root {\n${lines.join("\n")}\n}\n`;
}

/** Design Tokens Community Group format, readable by Figma plugins and Style Dictionary. */
export function jsonTokens(item: RegistryItem, values: Values): string {
  const tokens = Object.fromEntries(
    tokenControls(item).map((c) => {
      const value = values[c.prop] as number;
      if (c.type === "color") return [c.prop, { $type: "color", $value: values[c.prop], $description: c.label }];
      if (c.unit === "px") return [c.prop, { $type: "dimension", $value: { value, unit: "px" }, $description: c.label }];
      if (c.unit === "ms" || c.unit === "s") return [c.prop, { $type: "duration", $value: { value, unit: c.unit }, $description: c.label }];
      return [c.prop, { $type: "number", $value: value, $description: c.label }];
    }),
  );
  return `${JSON.stringify({ [item.slug]: tokens }, null, 2)}\n`;
}

export const installCommand = (item: RegistryItem) => {
  const names = Object.keys(item.dependencies);
  return names.length ? `npm install ${names.join(" ")}` : "";
};

export const shadcnCommand = (item: RegistryItem, siteUrl: string) => `npx shadcn@latest add ${siteUrl}/r/${item.slug}.json`;

const REACT = "19.3.1";
const TAILWIND = "4.3.5";
const bare = (range: string) => range.replace(/^[^\d]*/, "");
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function page(item: RegistryItem, head: string, body: string) {
  const full = item.layout === "fill" || item.layout === "scroll";
  const place = full ? "min-height: 100vh" : "min-height: 100vh; display: grid; place-items: center; padding: 2rem";
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(item.name)}</title>
    <!-- ${escapeHtml(item.name)} from K57Forge, MIT licence. -->
    <!-- This build of Tailwind runs in the browser. Compile your CSS before you go live. -->
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@${TAILWIND}"></script>
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; }
      #root { ${place}; }${full ? "\n      #root > * { min-height: 100vh; }" : ""}
    </style>
${head}  </head>
  <body>
${body}
  </body>
</html>
`;
}

/** Static items: the finished markup, with no script of their own. */
export function staticHtml(item: RegistryItem, markup: string): string {
  const pretty = markup
    .replace(/<style[^>]*>\s*/g, "\n<style>\n")
    .replace(/\s*<\/style>/g, "\n</style>\n")
    .replace(/(<\/(?:section|article|header|footer|main|nav|div|ul|li|h[1-6]|p|details|summary|label|svg|a|button|blockquote)>)(?=<)/g, "$1\n");
  return page(item, "", `<div id="root">${pretty}</div>`);
}

/** Interactive items: the same component as plain ES modules, with no build step. */
export function moduleHtml(item: RegistryItem, source: ItemSource, values: Values): string {
  const external = "?external=react,react-dom,three";
  const imports: Record<string, string> = {
    react: `https://esm.sh/react@${REACT}`,
    "react/jsx-runtime": `https://esm.sh/react@${REACT}/jsx-runtime`,
    "react-dom": `https://esm.sh/react-dom@${REACT}?external=react`,
    "react-dom/client": `https://esm.sh/react-dom@${REACT}/client?external=react`,
  };
  for (const [name, range] of Object.entries(item.dependencies)) {
    const entry = name === "motion" ? "motion/react" : name;
    const url = name === "motion" ? `motion@${bare(range)}/react` : `${name}@${bare(range)}`;
    imports[entry] = `https://esm.sh/${url}${name === "three" ? "" : external}`;
  }
  const code = applyValues(source.js, item.component, changedValues(item, values)).replace(/<\/(script)/gi, "<\\/$1");
  const head = `    <script type="importmap">\n${JSON.stringify({ imports }, null, 2).replace(/^/gm, "      ")}\n    </script>\n`;
  const body = `    <div id="root"></div>
    <script type="module">
import { createElement } from "react";
import { createRoot } from "react-dom/client";
${code.trimEnd()}

createRoot(document.getElementById("root")).render(createElement(${item.component}));
    </script>`;
  return page(item, head, body);
}

export type Agent = "claude-code" | "codex" | "other";
export const agentNames: Record<Agent, string> = { "claude-code": "Claude Code", codex: "Codex", other: "Another agent" };

/** A fixed template: the same input always gives the same prompt, and nothing is sent anywhere. */
export function agentPrompt(item: RegistryItem, source: ItemSource, values: Values, agent: Agent): string {
  const install = installCommand(item);
  const opening = {
    "claude-code": "Look at package.json and one existing component first, so you match how this project is set up. Then make the change directly.",
    codex: "Read AGENTS.md if there is one, check package.json and one existing component for conventions, then apply the change as a patch.",
    other: "Check how this project organises components and styles before you write anything, and follow it.",
  }[agent];
  const steps = [
    `Save the source below as \`components/k57forge/${item.slug}.tsx\`, or wherever this project keeps components.`,
    install ? `Install what it imports: \`${install}\`. Use the package manager this project already uses.` : "It has no dependencies beyond React. Do not add any.",
    "It is styled with Tailwind CSS v4 classes. If the project does not use Tailwind v4, translate the classes to the styling it does use, and keep the result visually identical.",
    "Do not redesign it, rename its props, or change its default values. They were set on purpose.",
    "Replace the sample text with real content from this project where it is obvious. Ask me where it is not.",
    `Keep the accessibility behaviour: ${item.a11y}`,
    "Run the type checker and the linter, and fix what they report in this file.",
  ];
  return `Add the ${item.name} component (${item.kind}) to this project.

${item.description}

${opening}

${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}

Source, MIT licence, from K57Forge:

\`\`\`tsx
${reactSource(item, source, values).trimEnd()}
\`\`\`

Use it like this:

\`\`\`tsx
import { ${item.component} } from "@/components/k57forge/${item.slug}";

<${item.component} />
\`\`\`
`;
}

export function bundleReadme(item: RegistryItem): string {
  const install = installCommand(item);
  const credits = item.credits.map((c) => `- ${c.name}, ${c.license}: ${c.url}`).join("\n");
  return `# ${item.name}

${item.description}

## In a React project

1. Copy \`${item.slug}.tsx\` into your components folder.
${install ? `2. Run \`${install}\`.\n3.` : "2."} Render \`<${item.component} />\`. Your changes are already its default values.

It needs React 19 and Tailwind CSS 4.

## Without a build step

Open \`${item.slug}.html\` in a browser. It loads Tailwind${item.static ? "" : " and React"} from a CDN, which is fine for trying things out. Bundle them yourself before you go live.

## Tokens

\`tokens.css\` and \`tokens.json\` list the colours and sizes you chose.

## Accessibility

${item.a11y}

## Licence

MIT, see LICENSE.${credits ? `\n\nAlso used here:\n\n${credits}` : ""}
`;
}

/** Only changed values, as URL-safe text. Used for share links and the fullscreen preview. */
export const encodeValues = (item: RegistryItem, values: Values) => {
  const changed = changedValues(item, values);
  return Object.keys(changed).length ? `v=${encodeURIComponent(JSON.stringify(changed))}` : "";
};

/** Share links are untrusted input: unknown props are dropped and every value is checked against its control. */
export function decodeValues(item: RegistryItem, hash: string): Values {
  const defaults = Object.fromEntries(item.controls.map((c) => [c.prop, c.default]));
  try {
    const raw = new URLSearchParams(hash.replace(/^#/, "")).get("v");
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return Object.fromEntries(item.controls.map((c) => [c.prop, c.prop in parsed ? cleanValue(c, parsed[c.prop]) : c.default]));
  } catch {
    return defaults;
  }
}
