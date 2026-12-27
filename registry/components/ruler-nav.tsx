"use client";

import { useRef, useState, type PointerEvent } from "react";

export interface RulerNavItem {
  label: string;
  href: string;
}

export interface RulerNavProps {
  items?: RulerNavItem[];
  accent?: string;
  ink?: string;
  /** Marks between two labelled entries. */
  subdivisions?: number;
  gap?: number;
  reach?: number;
  length?: number;
  fontSize?: number;
}

const sampleItems: RulerNavItem[] = [
  { label: "Introduction", href: "#introduction" },
  { label: "Materials", href: "#materials" },
  { label: "Tooling", href: "#tooling" },
  { label: "Finishing", href: "#finishing" },
  { label: "Care", href: "#care" },
];

/** Section navigation drawn as a ruler. Marks stretch toward the pointer and labels ride on them. */
export function RulerNav({
  items = sampleItems,
  accent = "#c0264c",
  ink = "#1c2430",
  subdivisions = 4,
  gap = 11,
  reach = 90,
  length = 64,
  fontSize = 17,
}: RulerNavProps) {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  function stretch(event: PointerEvent<HTMLElement>) {
    const top = event.currentTarget.getBoundingClientRect().top;
    for (const el of event.currentTarget.querySelectorAll<HTMLElement>("[data-mark]")) {
      const distance = Math.abs(event.clientY - top - (el.offsetTop + el.offsetHeight / 2));
      const near = Math.max(0, 1 - distance / reach);
      el.style.setProperty("--near", String(near * near * (3 - 2 * near)));
    }
  }

  function relax() {
    nav.current?.querySelectorAll<HTMLElement>("[data-mark]").forEach((el) => el.style.removeProperty("--near"));
  }

  const mark = "block h-[2px] shrink-0 bg-current transition-[width] duration-200 ease-out motion-reduce:transition-none";

  return (
    <nav ref={nav} aria-label="Sections" onPointerMove={stretch} onPointerLeave={relax} className="relative py-4 pr-24" style={{ color: ink, fontSize }}>
      <ul className="m-0 flex list-none flex-col p-0" style={{ gap }}>
        {items.map((item, i) => (
          <li key={item.href} className="flex flex-col" style={{ gap }}>
            <a
              data-mark
              href={item.href}
              aria-current={current === i ? "location" : undefined}
              onClick={() => setCurrent(i)}
              className="flex h-[2px] items-center gap-3 leading-none font-semibold whitespace-nowrap focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-none"
              style={{ color: current === i ? accent : undefined }}
            >
              <span className={mark} style={{ width: `calc(${length * 0.55}px + var(--near, ${current === i ? 0.6 : 0}) * ${length}px)` }} />
              <span className="py-2">{item.label}</span>
            </a>
            {i < items.length - 1 &&
              Array.from({ length: subdivisions }, (_, j) => (
                <span key={j} data-mark aria-hidden className="block opacity-45">
                  <span className={mark} style={{ width: `calc(${length * 0.22}px + var(--near, 0) * ${length * 0.8}px)` }} />
                </span>
              ))}
          </li>
        ))}
      </ul>
    </nav>
  );
}
