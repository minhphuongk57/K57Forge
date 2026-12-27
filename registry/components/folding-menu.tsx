"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface FoldingMenuItem {
  label: string;
  hint?: string;
  onSelect?: () => void;
}

export interface FoldingMenuProps {
  label?: string;
  items?: FoldingMenuItem[];
  surface?: string;
  shade?: string;
  ink?: string;
  accent?: string;
  width?: number;
  rowHeight?: number;
  /** Seconds between one panel unfolding and the next. */
  stagger?: number;
}

const sampleItems: FoldingMenuItem[] = [
  { label: "Duplicate", hint: "D" },
  { label: "Rename", hint: "R" },
  { label: "Move to folder", hint: "M" },
  { label: "Export as PDF", hint: "E" },
  { label: "Archive", hint: "A" },
];

/** A dropdown that unfolds panel by panel like a paper map. */
export function FoldingMenu({
  label = "Map actions",
  items = sampleItems,
  surface = "#e9efe0",
  shade = "#cddabb",
  ink = "#1f2d1a",
  accent = "#2f6b2a",
  width = 250,
  rowHeight = 50,
  stagger = 0.055,
}: FoldingMenuProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const outside = (e: globalThis.PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  function key(event: KeyboardEvent) {
    const all = [...(root.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const wrap = (i: number) => all[(i + all.length) % all.length];
    if (event.key === "Escape") return close();
    if (event.key === "Tab") return setOpen(false);
    const letter = event.key.length === 1 && all.find((el) => el.textContent?.toLowerCase().startsWith(event.key.toLowerCase()));
    const target = { ArrowDown: wrap(at + 1), ArrowUp: wrap(at - 1), Home: all[0], End: all.at(-1) }[event.key] ?? letter;
    if (!target) return;
    event.preventDefault();
    target.focus();
  }

  return (
    <div ref={root} className="relative inline-block" style={{ color: ink, width }}>
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex w-full cursor-pointer items-center justify-between px-5 font-semibold focus-visible:outline-3 focus-visible:outline-offset-3"
        style={{ height: rowHeight + 6, background: accent, color: surface, outlineColor: accent }}
      >
        {label}
        <motion.svg width="14" height="14" viewBox="0 0 14 14" aria-hidden animate={{ rotate: open ? 180 : 0 }}>
          <path d="M1 4l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
        </motion.svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            role="menu"
            aria-label={label}
            onKeyDown={key}
            initial="shut"
            animate="flat"
            exit="shut"
            variants={{ flat: { transition: { staggerChildren: stagger } }, shut: { transition: { staggerChildren: stagger * 0.6, staggerDirection: -1 } } }}
            className="absolute top-full left-0 z-20 w-full perspective-[900px]"
          >
            {items.map((item, i) => (
              <motion.button
                key={item.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  item.onSelect?.();
                  close();
                }}
                variants={{
                  shut: reduced ? { opacity: 0 } : { rotateX: i % 2 ? 88 : -88, opacity: 0, y: -rowHeight * 0.5 },
                  flat: { rotateX: 0, opacity: 1, y: 0 },
                }}
                transition={{ type: "spring", stiffness: 380, damping: 26 }}
                className="flex w-full cursor-pointer items-center justify-between px-5 text-left font-medium transition-[padding] duration-200 hover:pl-7 focus-visible:pl-7 focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                style={{ height: rowHeight, background: i % 2 ? surface : shade, transformOrigin: i % 2 ? "bottom" : "top" }}
              >
                {item.label}
                {item.hint && <kbd className="font-mono text-xs opacity-70">{item.hint}</kbd>}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
