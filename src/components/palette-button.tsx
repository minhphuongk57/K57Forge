"use client";

import { Search } from "lucide-react";

export const openPalette = () => dispatchEvent(new Event("k57forge:palette"));

export function PaletteButton() {
  return (
    <button type="button" onClick={openPalette} aria-label="Search and commands" aria-keyshortcuts="Control+K Meta+K" className="flex h-9 items-center gap-3 px-2.5 max-[359px]:hidden text-[15px] text-muted hover:text-ink md:border md:border-line md:pr-2 md:pl-3 md:hover:border-ink">
      <Search size={17} aria-hidden />
      <span className="hidden md:inline">Search</span>
      <kbd className="hidden bg-surface px-1.5 font-mono text-xs leading-5 md:inline">Ctrl K</kbd>
    </button>
  );
}
