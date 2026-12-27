"use client";

import { Code, Maximize, Moon, Play, RotateCcw, Sun } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { decodeValues, encodeValues, cleanValue } from "@/lib/export";
import { categories, defaultsOf, items, type ItemSource, type RegistryItem, type Value, type Values } from "@/lib/registry";
import { search } from "@/lib/search";
import { visit } from "@/lib/storage";
import { CopyButton } from "./copy-button";
import { ExportPanel } from "./export-panel";
import { FavoriteButton } from "./favorite-button";
import { Inspector } from "./inspector";
import { PreviewFrame } from "./preview-frame";
import { ViewportSwitch, viewportWidth, type Viewport } from "./viewport-switch";

function Navigator({ current }: { current: string }) {
  const [query, setQuery] = useState("");
  const found = search(items, query);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (el && list.current) list.current.scrollTop = el.offsetTop - list.current.clientHeight / 3;
  }, [current]);
  return (
    <nav aria-label="Components" className="flex min-h-0 flex-col border-line max-lg:hidden lg:border-r">
      <input type="search" aria-label="Filter components" placeholder="Filter" value={query} onChange={(e) => setQuery(e.target.value)} className="m-3 h-9 border border-line bg-raised px-3 text-[15px] placeholder:text-muted" />
      <div ref={list} className="relative min-h-0 flex-1 overflow-y-auto pb-6">
        {categories.map((c, i) => {
          const inside = found.filter((item) => item.category === c.id);
          if (!inside.length) return null;
          return (
            <section key={c.id} className="mb-3">
              <h2 className="sticky top-0 z-10 flex items-center gap-2 bg-bg px-3 py-1.5 text-sm font-semibold">
                <span aria-hidden className="h-3.5 w-1.5" style={{ background: `var(--t${i + 1})` }} />
                {c.name}
              </h2>
              <ul>
                {inside.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/studio/${item.slug}`} prefetch={false} aria-current={item.slug === current ? "page" : undefined} className="block py-1.5 pr-3 pl-[26px] text-[15px] text-muted hover:text-ink aria-[current]:bg-ink aria-[current]:text-bg">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </nav>
  );
}

export function Studio({ item, source, initial }: { item: RegistryItem; source: ItemSource; initial: { code: string; html: string } }) {
  const [values, setValues] = useState<Values>(() => defaultsOf(item));
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [stage, setStage] = useState(item.stage);
  const [run, setRun] = useState(0);
  const [showCode, setShowCode] = useState(true);
  const [restored, setRestored] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const encoded = encodeValues(item, values);

  // The page is static, so a shared link can only be read once we are in the browser.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues(decodeValues(item, location.hash));
    setRestored(true);
    visit(item.slug);
  }, [item]);

  useEffect(() => {
    if (!restored) return;
    const timer = setTimeout(() => history.replaceState(history.state, "", encoded ? `#${encoded}` : location.pathname), 200);
    return () => clearTimeout(timer);
  }, [encoded, restored]);

  const change = useCallback(
    (prop: string, value: Value) => {
      const control = item.controls.find((c) => c.prop === prop)!;
      setValues((v) => ({ ...v, [prop]: cleanValue(control, value) }));
    },
    [item],
  );

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const action = {
        "1": () => setViewport("desktop"),
        "2": () => setViewport("tablet"),
        "3": () => setViewport("mobile"),
        b: () => setStage((s) => (s === "dark" ? "light" : "dark")),
        c: () => setShowCode((s) => !s),
        p: () => setRun((r) => r + 1),
        r: () => setValues(defaultsOf(item)),
      }[e.key];
      action?.();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [item]);

  const icon = "grid size-9 place-items-center text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-bg";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:h-[calc(100dvh-59px)] lg:grid-cols-[14.5rem_minmax(0,1fr)_19rem]">
      <Navigator current={item.slug} />

      <div className="flex min-h-0 min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5">
          <h1 className="display text-xl [--w:100%]">{item.name}</h1>
          <Link href={`/library/${item.slug}`} className="text-[15px] text-muted underline-offset-4 hover:text-ink hover:underline">Details</Link>
          <div className="ml-auto flex items-center">
            <button type="button" onClick={() => setRun(run + 1)} aria-label="Replay (P)" title="Replay (P)" className={icon}><Play size={17} aria-hidden /></button>
            <button type="button" onClick={() => setStage(stage === "dark" ? "light" : "dark")} aria-label={`Use a ${stage === "dark" ? "light" : "dark"} background (B)`} title="Background (B)" className={icon}>
              {stage === "dark" ? <Sun size={17} aria-hidden /> : <Moon size={17} aria-hidden />}
            </button>
            <ViewportSwitch value={viewport} onChange={setViewport} />
            <button type="button" onClick={() => (frame.current?.requestFullscreen ? frame.current.requestFullscreen() : window.open(`/preview/${item.slug}#${encoded}`))} aria-label="Fullscreen" title="Fullscreen" className={icon}><Maximize size={17} aria-hidden /></button>
            <button type="button" aria-pressed={showCode} onClick={() => setShowCode(!showCode)} aria-label="Source and export (C)" title="Source and export (C)" className={icon}><Code size={17} aria-hidden /></button>
          </div>
        </div>
        <div className="flex min-h-[55vh] flex-1 bg-surface lg:min-h-0" style={{ backgroundImage: "radial-gradient(var(--line) 1px, transparent 1px)", backgroundSize: "18px 18px" }}>
          <PreviewFrame item={item} values={values} stage={stage} run={run} viewport={viewportWidth(viewport, item.layout === "fill")} frameRef={frame} className="flex-1" />
        </div>
        {showCode && <ExportPanel item={item} source={source} values={values} initial={initial} className="h-80 border-t-4 border-ink lg:h-[38%]" />}
      </div>

      <aside aria-label="Properties" className="flex min-h-0 flex-col border-line bg-surface lg:border-l">
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <h2 className="font-semibold">Properties</h2>
          <button type="button" disabled={!encoded} onClick={() => setValues(defaultsOf(item))} title="Reset to defaults (R)" className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline disabled:cursor-default disabled:opacity-45 disabled:hover:no-underline">
            <RotateCcw size={14} aria-hidden /> Reset
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Inspector item={item} values={values} onChange={change} />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-sm">
          <CopyButton text={() => `${location.origin}/studio/${item.slug}${encoded ? `#${encoded}` : ""}`} label="Copy share link" className="hover:underline" />
          <FavoriteButton slug={item.slug} name={item.name} className="p-1 text-muted hover:text-ink" />
        </div>
      </aside>
    </div>
  );
}
