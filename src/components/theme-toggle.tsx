"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

const KEY = "k57forge:theme";
const order = ["system", "light", "dark"] as const;
type Theme = (typeof order)[number];
const listeners = new Set<() => void>();

const read = (): Theme => {
  try {
    const saved = localStorage.getItem(KEY) as Theme | null;
    return saved && order.includes(saved) ? saved : "system";
  } catch {
    return "system";
  }
};

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function cycleTheme() {
  const next = order[(order.indexOf(read()) + 1) % order.length];
  try {
    localStorage.setItem(KEY, next);
  } catch {}
  apply(next);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => "system");
  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => apply(read());
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const Icon = { system: Monitor, light: Sun, dark: Moon }[theme];
  return (
    <button type="button" onClick={cycleTheme} aria-label={`Theme: ${theme}. Change theme`} title={`Theme: ${theme}`} className="grid size-9 place-items-center hover:bg-surface">
      <Icon size={18} aria-hidden />
    </button>
  );
}
