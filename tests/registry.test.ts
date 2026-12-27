import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { categories, collections, getItem, items } from "@/lib/registry";
import { search } from "@/lib/search";

describe("registry", () => {
  it("has between 30 and 50 items and fills every category", () => {
    expect(items.length).toBeGreaterThanOrEqual(30);
    expect(items.length).toBeLessThanOrEqual(50);
    for (const c of categories) expect(items.filter((i) => i.category === c.id).length, c.id).toBeGreaterThanOrEqual(5);
  });

  it("describes each item differently", () => {
    expect(new Set(items.map((i) => i.name)).size).toBe(items.length);
    expect(new Set(items.map((i) => i.description)).size).toBe(items.length);
  });

  it.each(items.map((i) => [i.slug, i] as const))("%s has a poster, a licence and usable controls", (slug, item) => {
    expect(existsSync(`public/posters/${slug}.webp`)).toBe(true);
    expect(item.license).toBe("MIT");
    expect(item.a11y.length).toBeGreaterThan(10);
    expect(new Set(item.controls.map((c) => c.prop)).size).toBe(item.controls.length);
  });

  it("only features items that exist", () => {
    for (const slug of collections.flatMap((c) => c.slugs)) expect(getItem(slug), slug).toBeDefined();
    for (const slug of collections.find((c) => c.id === "no-js")!.slugs) expect(getItem(slug)!.static, slug).toBe(true);
  });
});

describe("search", () => {
  it("puts name matches first", () => expect(search(items, "loupe")[0].slug).toBe("loupe-glass"));
  it("finds items by kind, tag and technology", () => {
    expect(search(items, "pricing").map((i) => i.slug)).toContain("receipt-pricing");
    expect(search(items, "three.js").map((i) => i.slug)).toContain("matcap-knot");
  });
  it("needs every word to match", () => expect(search(items, "glass zebra")).toEqual([]));
  it("returns everything for an empty query", () => expect(search(items, "  ")).toHaveLength(items.length));
});
