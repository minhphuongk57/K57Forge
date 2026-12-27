"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { categories, items, techNames, type RegistryItem, type Tech } from "@/lib/registry";
import { search } from "@/lib/search";
import { useFavorites, useRecent } from "@/lib/storage";
import { useQuery } from "@/lib/use-query";
import { ItemCard } from "./item-card";

const effects = [...new Set(items.flatMap((i) => i.effects))].filter((e) => e !== "none").sort();
const techs = (Object.keys(techNames) as Tech[]).filter((t) => t !== "react" && items.some((i) => i.tech.includes(t)));
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);

const keep: Record<string, (item: RegistryItem, value: string) => boolean> = {
  category: (i, v) => i.category === v,
  framework: (i, v) => i.frameworks.includes(v as "react" | "html"),
  tech: (i, v) => i.tech.includes(v as Tech),
  effect: (i, v) => i.effects.includes(v),
};

export function Library() {
  const [params, set] = useQuery();
  const favorites = useFavorites();
  const recent = useRecent();
  const input = useRef<HTMLInputElement>(null);
  const query = params.get("q") ?? "";
  const saved = params.get("saved") === "1";

  const without = (skip?: string) =>
    search(items, query).filter((item) => (!saved || favorites.includes(item.slug)) && Object.entries(keep).every(([key, test]) => key === skip || !params.get(key) || test(item, params.get(key)!)));
  const shown = without();
  const pool = without("category");
  const filtered = [...params.keys()].length > 0;
  const recentItems = recent.flatMap((slug) => items.filter((i) => i.slug === slug)).slice(0, 5);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
      e.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const select = (key: string, label: string, options: [string, string][]) => (
    <select
      aria-label={label}
      value={params.get(key) ?? ""}
      onChange={(e) => set({ [key]: e.target.value })}
      className="h-10 min-w-0 border border-line bg-surface px-2.5 text-[15px] hover:border-ink"
      style={params.get(key) ? { borderColor: "var(--ink)", fontWeight: 600 } : undefined}
    >
      <option value="">{label}</option>
      {options.map(([value, name]) => (
        <option key={value} value={value}>
          {name}
        </option>
      ))}
    </select>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="px-4 pt-6 md:px-8 lg:sticky lg:top-[59px] lg:h-[calc(100dvh-59px)] lg:overflow-y-auto lg:pr-0">
        <h1 className="display text-4xl">Library</h1>
        <div role="group" aria-label="Category" className="mt-5 flex gap-x-1 overflow-x-auto pb-2 [scrollbar-width:none] lg:flex-col lg:overflow-visible">
          {[{ id: "", name: "Everything" }, ...categories].map((c, i) => {
            const active = (params.get("category") ?? "") === c.id;
            const count = c.id ? pool.filter((item) => item.category === c.id).length : pool.length;
            return (
              <button key={c.id} type="button" aria-pressed={active} onClick={() => set({ category: c.id })} className="group flex shrink-0 items-center gap-3 px-2 py-2 text-left font-medium text-muted hover:text-ink aria-pressed:text-ink lg:px-0">
                <span aria-hidden className={`h-5 w-1.5 transition-[width] group-hover:w-4 group-aria-pressed:w-6 ${i ? "" : "temper-edge"}`} style={i ? { background: `var(--t${i})` } : undefined} />
                {c.name}
                <span className="font-mono text-[13px] font-normal lg:ml-auto">{count}</span>
              </button>
            );
          })}
        </div>
        {recentItems.length > 0 && (
          <div className="mt-8 hidden lg:block">
            <h2 className="text-sm font-semibold">Recently viewed</h2>
            <ul className="mt-2 grid gap-1.5 text-[15px]">
              {recentItems.map((item) => (
                <li key={item.slug}>
                  <a href={`/library/${item.slug}`} className="text-muted underline-offset-4 hover:text-ink hover:underline">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      <div className="min-w-0 px-4 pt-6 pb-24 md:px-8 lg:pl-12">
        <search className="flex flex-wrap items-center gap-2">
          <input
            ref={input}
            type="search"
            aria-label="Search the library"
            aria-keyshortcuts="/"
            placeholder="Search: glass, scroll, pricing…"
            value={query}
            onChange={(e) => set({ q: e.target.value })}
            className="h-10 min-w-52 flex-1 border border-line bg-raised px-3.5 text-[16px] placeholder:text-muted hover:border-ink"
          />
          {select("framework", "Any framework", [["react", "React"], ["html", "HTML and CSS only"]])}
          {select("tech", "Any technology", techs.map((t) => [t, techNames[t]]))}
          {select("effect", "Any effect", effects.map((e) => [e, upper(e)]))}
          <button type="button" aria-pressed={saved} onClick={() => set({ saved: saved ? null : "1" })} className="h-10 border border-line bg-surface px-3.5 text-[15px] hover:border-ink aria-pressed:bg-ink aria-pressed:text-bg">
            Favourites ({favorites.length})
          </button>
        </search>

        <div className="mt-4 flex min-h-8 items-center gap-4 text-[15px] text-muted">
          <p role="status">
            {shown.length} {shown.length === 1 ? "item" : "items"}
          </p>
          {filtered && (
            <button type="button" onClick={() => set(Object.fromEntries([...params.keys()].map((k) => [k, null])))} className="inline-flex items-center gap-1.5 text-ink underline underline-offset-4">
              <X size={15} aria-hidden /> Clear filters
            </button>
          )}
        </div>

        {shown.length ? (
          <ul className="mt-4 grid gap-x-7 gap-y-11 sm:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
            {shown.map((item, i) => (
              <li key={item.slug}>
                <ItemCard item={item} eager={i < 6} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-16 max-w-md">
            <p className="display text-4xl">{saved && !favorites.length ? "No favourites yet" : "Nothing fits those filters"}</p>
            <p className="mt-3 text-muted">
              {saved && !favorites.length ? "Press the star on any item and it will be kept here, in this browser." : "Take one filter away, or search for a material such as metal, paper or glass."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
