"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const CHANGED = "k57forge:query";

function subscribe(listener: () => void) {
  addEventListener("popstate", listener);
  addEventListener(CHANGED, listener);
  return () => {
    removeEventListener("popstate", listener);
    removeEventListener(CHANGED, listener);
  };
}

/** Filters live in the address bar, so a filtered library can be shared. The page itself stays static. */
export function useQuery() {
  const text = useSyncExternalStore(subscribe, () => location.search, () => "");
  const params = useMemo(() => new URLSearchParams(text), [text]);
  const set = useCallback((changes: Record<string, string | null>) => {
    const next = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    history.replaceState(history.state, "", query ? `?${query}` : location.pathname);
    dispatchEvent(new Event(CHANGED));
  }, []);
  return [params, set] as const;
}
