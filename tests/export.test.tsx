import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import sources from "@/generated/sources.json";
import { loaders } from "@/generated/loaders";
import { bundleFiles } from "@/lib/bundle";
import { agentPrompt, applyValues, changedValues, cssTokens, decodeValues, encodeValues, jsonTokens, moduleHtml, reactSource, usageSource } from "@/lib/export";
import { defaultsOf, getItem, items, type ItemSource, type RegistryItem, type Values } from "@/lib/registry";

const source = (slug: string) => (sources as Record<string, ItemSource>)[slug];

/** Moves every control away from its default. */
function altered(item: RegistryItem): Values {
  return Object.fromEntries(
    item.controls.map((c) => {
      if (c.type === "color") return [c.prop, c.default === "#123456" ? "#654321" : "#123456"];
      if (c.type === "range") return [c.prop, c.default === c.max ? c.min! : c.max!];
      if (c.type === "boolean") return [c.prop, !c.default];
      return [c.prop, `He said "hi" \\ {x} </script> $& é`];
    }),
  );
}

const syntaxErrors = (code: string) =>
  ts.transpileModule(code, { reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }, fileName: "x.tsx" }).diagnostics?.map((d) => ts.flattenDiagnosticMessageText(d.messageText, " "));

describe.each(items.map((i) => [i.slug, i] as const))("%s", (slug, item) => {
  it("exports the untouched source for default values", () => {
    expect(reactSource(item, source(slug), defaultsOf(item))).toBe(source(slug).tsx);
  });

  it("writes every changed value into valid TSX and JS", () => {
    const values = altered(item);
    const changed = changedValues(item, values);
    expect(Object.keys(changed)).toHaveLength(item.controls.length);
    for (const kind of ["tsx", "js"] as const) {
      const code = applyValues(source(slug)[kind], item.component, changed);
      expect(syntaxErrors(code)).toEqual([]);
      for (const [prop, value] of Object.entries(changed)) expect(code).toContain(`${prop} = ${JSON.stringify(value)}`);
    }
    expect(syntaxErrors(usageSource(item, values))).toEqual([]);
  });

  it("survives a round trip through a share link", () => {
    const values = altered(item);
    expect(decodeValues(item, `#${encodeValues(item, values)}`)).toEqual(values);
    expect(encodeValues(item, defaultsOf(item))).toBe("");
  });

  it("renders on the server", async () => {
    const Item = await loaders[slug]();
    expect(renderToStaticMarkup(createElement(Item, altered(item))).length).toBeGreaterThan(40);
  });
});

it("rewritten defaults render the same markup as props", async () => {
  // The heart of the promise: what the preview shows is what the export contains.
  for (const item of items.filter((i) => i.static)) {
    const values = changedValues(item, altered(item));
    const Item = await loaders[item.slug]();
    const js = applyValues(source(item.slug).js, item.component, values)
      .replace(/^import \{(.+)\} from "react\/jsx-runtime";$/m, (_, names: string) => `const {${names.replace(/ as /g, ": ")}} = runtime;`)
      .replace(/^export /gm, "");
    const runtime = await import("react/jsx-runtime");
    const Exported = new Function("runtime", `${js}\nreturn ${item.component};`)(runtime);
    expect(renderToStaticMarkup(createElement(Exported)), item.slug).toBe(renderToStaticMarkup(createElement(Item, values)));
  }
});

describe("share links", () => {
  const item = getItem("magnetic-button")!;
  it("ignores broken and hostile input", () => {
    const hostile = `#v=${encodeURIComponent(JSON.stringify({ accent: "red;background:url(//evil)", radius: 1e9, label: 5, onClick: "alert(1)", __proto__: { x: 1 } }))}`;
    const values = decodeValues(item, hostile);
    expect(values.accent).toBe(item.controls.find((c) => c.prop === "accent")!.default);
    expect(values.radius).toBe(60);
    expect(values.label).toBe("Start a project");
    expect(values).not.toHaveProperty("onClick");
    for (const bad of ["", "#", "#v=%", "#v=null", "#v=[1]", "#v={"]) expect(decodeValues(item, bad)).toEqual(defaultsOf(item));
  });
});

describe("other formats", () => {
  const item = getItem("receipt-pricing")!;
  it("writes tokens as CSS and as JSON", () => {
    expect(cssTokens(item, defaultsOf(item))).toContain("--receipt-pricing-base-price: 12;");
    expect(JSON.parse(jsonTokens(item, defaultsOf(item)))["receipt-pricing"].table).toMatchObject({ $type: "color", $value: "#28574b" });
  });
  it("gives the same prompt for the same input, with the source inside", () => {
    const values = { ...defaultsOf(item), accent: "#abcdef" };
    const prompt = agentPrompt(item, source(item.slug), values, "codex");
    expect(prompt).toBe(agentPrompt(item, source(item.slug), values, "codex"));
    expect(prompt).toContain('accent = "#abcdef"');
    expect(prompt).toContain("npm install motion");
  });
  it("cannot be broken out of by text values", () => {
    const html = moduleHtml(item, source(item.slug), { ...defaultsOf(item), heading: "</script><script>alert(1)</script>" });
    expect(html.match(/<\/script>/g)).toHaveLength(3);
  });
  it("bundles every file, for static and interactive items", async () => {
    for (const slug of ["peel-card", "receipt-pricing"]) {
      const files = await bundleFiles(getItem(slug)!, source(slug), defaultsOf(getItem(slug)!));
      expect(Object.keys(files).sort()).toEqual([`${slug}.tsx`, `${slug}.html`, "example.tsx", "tokens.css", "tokens.json", "README.md", "LICENSE"].sort());
      for (const text of Object.values(files)) expect(text.length).toBeGreaterThan(20);
    }
  });
});
