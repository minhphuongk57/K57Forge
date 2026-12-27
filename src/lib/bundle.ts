import { loaders } from "@/generated/loaders";
import licence from "@/generated/licence.json";
import { bundleReadme, changedValues, cssTokens, jsonTokens, moduleHtml, reactSource, staticHtml, usageSource } from "./export";
import type { ItemSource, RegistryItem, Values } from "./registry";

/** Static items are rendered to finished markup here. The rest ship as plain ES modules. */
export async function buildHtml(item: RegistryItem, source: ItemSource, values: Values): Promise<string> {
  if (!item.static) return moduleHtml(item, source, values);
  const [{ renderToStaticMarkup }, { createElement }, Item] = await Promise.all([import("react-dom/server.browser"), import("react"), loaders[item.slug]()]);
  return staticHtml(item, renderToStaticMarkup(createElement(Item, changedValues(item, values))));
}

export async function bundleFiles(item: RegistryItem, source: ItemSource, values: Values): Promise<Record<string, string>> {
  return {
    [`${item.slug}.tsx`]: reactSource(item, source, values),
    [`${item.slug}.html`]: await buildHtml(item, source, values),
    "example.tsx": usageSource(item, {}).replace("@/components/k57forge/", "./"),
    "tokens.css": cssTokens(item, values),
    "tokens.json": jsonTokens(item, values),
    "README.md": bundleReadme(item),
    LICENSE: licence.text,
  };
}

export async function downloadBundle(item: RegistryItem, source: ItemSource, values: Values) {
  const { strToU8, zipSync } = await import("fflate");
  const files = await bundleFiles(item, source, values);
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([name, text]) => [`${item.slug}/${name}`, strToU8(text)])));
  const url = URL.createObjectURL(new Blob([zip as Uint8Array<ArrayBuffer>], { type: "application/zip" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${item.slug}.zip` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
