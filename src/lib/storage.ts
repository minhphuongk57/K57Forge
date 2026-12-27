"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: string[] }>();
const empty: string[] = [];

function read(key: string): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return empty;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  let value = empty;
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    if (Array.isArray(parsed)) value = parsed.filter((v) => typeof v === "string");
  } catch {}
  cache.set(key, { raw, value });
  return value;
}

function write(key: string, value: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", listener);
  };
}

const FAVORITES = "k57forge:favorites";
const RECENT = "k57forge:recent";

const useList = (key: string) => useSyncExternalStore(subscribe, () => read(key), () => empty);

export const useFavorites = () => useList(FAVORITES);
export const useRecent = () => useList(RECENT);

export function toggleFavorite(slug: string) {
  const list = read(FAVORITES);
  write(FAVORITES, list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list]);
}

export function visit(slug: string) {
  const list = read(RECENT);
  if (list[0] !== slug) write(RECENT, [slug, ...list.filter((s) => s !== slug)].slice(0, 12));
}
