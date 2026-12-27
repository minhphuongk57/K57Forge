"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { categories, categoryOf, items } from "@/lib/registry";
import { search } from "@/lib/search";
import { site } from "@/lib/site";
import { useRecent } from "@/lib/storage";
import { cycleTheme } from "./theme-toggle";

interface Entry {
  id: string;
  label: string;
  detail: string;
  color?: string;
  run: () => void;
}

const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

export function CommandPalette() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const recent = useRecent();

  useEffect(() => {
    let leader = 0;
    const show = () => {
      if (dialog.current?.open) return;
      setQuery("");
      setAt(0);
      setOpen(true);
      dialog.current?.showModal();
    };
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        return show();
      }
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      if (e.key === "g") return void (leader = Date.now());
      if (Date.now() - leader < 900) {
        const path = { h: "/", l: "/library", s: "/studio/magnetic-button", d: "/docs/start" }[e.key];
        leader = 0;
        if (path) router.push(path);
      }
    };
    addEventListener("k57forge:palette", show);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("k57forge:palette", show);
      removeEventListener("keydown", key);
    };
  }, [router]);

  const entries = useMemo<Entry[]>(() => {
    const go = (path: string) => () => router.push(path);
    const toEntry = (item: (typeof items)[number]): Entry => ({
      id: item.slug,
      label: item.name,
      detail: item.kind,
      color: `var(--t${categories.findIndex((c) => c.id === item.category) + 1})`,
      run: go(`/library/${item.slug}`),
    });
    const actions: Entry[] = [
      { id: "library", label: "Browse the library", detail: "G then L", run: go("/library") },
      { id: "favorites", label: "Show my favourites", detail: "Library", run: go("/library?saved=1") },
      { id: "studio", label: "Open the Studio", detail: "G then S", run: go("/studio/magnetic-button") },
      { id: "docs", label: "Read the docs", detail: "G then D", run: go("/docs/start") },
      { id: "theme", label: "Change theme", detail: "System, light, dark", run: cycleTheme },
      { id: "github", label: "View the source on GitHub", detail: "github.com", run: () => window.open(site.repository, "_blank", "noopener") },
    ];
    if (!query.trim()) {
      const seen = recent.flatMap((slug) => items.filter((i) => i.slug === slug)).slice(0, 5);
      return [...seen.map(toEntry), ...actions];
    }
    const q = query.trim().toLowerCase();
    return [...search(items, query).slice(0, 12).map(toEntry), ...actions.filter((a) => a.label.toLowerCase().includes(q))];
  }, [query, recent, router]);

  const current = Math.min(at, entries.length - 1);
  const choose = (entry?: Entry) => {
    if (!entry) return;
    dialog.current?.close();
    entry.run();
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Search and commands"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="mx-auto mt-[12vh] mb-auto w-[calc(100%-2rem)] max-w-xl bg-raised text-ink shadow-2xl backdrop:bg-black/50"
    >
      {open && (
        <div>
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={entries[current] ? `palette-${entries[current].id}` : undefined}
            aria-label="Search components and commands"
            placeholder="Search components and commands"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setAt(0);
            }}
            onKeyDown={(e) => {
              const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
              if (step) {
                e.preventDefault();
                const next = (current + step + entries.length) % Math.max(1, entries.length);
                setAt(next);
                list.current?.children[next]?.scrollIntoView({ block: "nearest" });
              }
              if (e.key === "Enter") choose(entries[current]);
            }}
            className="w-full border-b border-line bg-transparent px-5 py-4 text-lg outline-none placeholder:text-muted"
          />
          <ul ref={list} id="palette-list" role="listbox" aria-label="Results" className="max-h-[52vh] overflow-y-auto py-2">
            {entries.map((entry, i) => (
              <li
                key={entry.id}
                id={`palette-${entry.id}`}
                role="option"
                aria-selected={i === current}
                onPointerMove={() => setAt(i)}
                onClick={() => choose(entry)}
                className="flex cursor-pointer items-center gap-3 px-5 py-2.5 aria-selected:bg-ink aria-selected:text-bg"
              >
                <span aria-hidden className="size-2.5 shrink-0" style={{ background: entry.color ?? "currentColor", opacity: entry.color ? 1 : 0.35 }} />
                <span className="font-medium">{entry.label}</span>
                <span className="ml-auto text-sm opacity-75">{entry.detail}</span>
              </li>
            ))}
            {!entries.length && <li className="px-5 py-6 text-muted">Nothing matches “{query}”. Try a material, such as glass, or a part, such as {categoryOf("components").name.toLowerCase()}.</li>}
          </ul>
        </div>
      )}
    </dialog>
  );
}
