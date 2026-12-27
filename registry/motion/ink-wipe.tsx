"use client";

import { useRef, useState, type ReactNode } from "react";
import { animate, useReducedMotion } from "motion/react";

export interface InkWipeView {
  label: string;
  content: ReactNode;
}

export interface InkWipeProps {
  views?: InkWipeView[];
  first?: string;
  second?: string;
  ink?: string;
  wipe?: string;
  fontSize?: number;
  /** How far the leading edge bulges ahead of the sides, in percent. */
  bulge?: number;
  duration?: number;
}

const sampleViews: InkWipeView[] = [
  { label: "Tides", content: "The harbour empties twice a day" },
  { label: "Crew", content: "Nine people and one very old dog" },
  { label: "Catch", content: "Sold on the quay before seven" },
];

/** A view transition: ink floods up with a curved front, the view swaps while covered, and the ink drains off. */
export function InkWipe({
  views = sampleViews,
  first = "#cfe8e4",
  second = "#f7d9cf",
  ink = "#12302e",
  wipe = "#0d3b3e",
  fontSize = 112,
  bulge = 34,
  duration = 0.55,
}: InkWipeProps) {
  const [active, setActive] = useState(0);
  const path = useRef<SVGPathElement>(null);
  const busy = useRef(false);
  const reduced = useReducedMotion();

  async function go(next: number) {
    if (busy.current || next === active) return;
    if (reduced) return setActive(next);
    busy.current = true;
    const set = (d: string) => path.current?.setAttribute("d", d);
    const curve = (t: number) => Math.sin(Math.PI * t) * bulge;
    await animate(0, 1, {
      duration,
      ease: [0.7, 0, 0.6, 1],
      onUpdate: (t) => set(`M0 100 V${100 - t * 100} Q50 ${100 - t * 100 - curve(t)} 100 ${100 - t * 100} V100 Z`),
    });
    setActive(next);
    await animate(0, 1, {
      duration: duration * 1.1,
      ease: [0.3, 0, 0.2, 1],
      onUpdate: (t) => set(`M0 0 V${100 - t * 100} Q50 ${100 - t * 100 - curve(t)} 100 ${100 - t * 100} V0 Z`),
    });
    set("");
    busy.current = false;
  }

  return (
    <section className="@container relative isolate flex size-full min-h-96 flex-col justify-between overflow-hidden p-6 md:p-12" style={{ background: active % 2 ? second : first, color: ink }}>
      <nav aria-label="Views" className="relative z-20 flex gap-6 mix-blend-difference">
        {views.map((view, i) => (
          <button
            key={view.label}
            type="button"
            aria-current={active === i ? "page" : undefined}
            onClick={() => go(i)}
            className="cursor-pointer border-b-2 border-transparent py-2 text-lg font-semibold aria-[current]:border-current focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{ color: "#fff" }}
          >
            {view.label}
          </button>
        ))}
      </nav>
      <div aria-live="polite" className="max-w-[12ch] leading-[.95] font-semibold tracking-[-.04em]" style={{ fontSize: `clamp(2.6rem, ${fontSize / 11}cqw, ${fontSize}px)` }}>
        {views[active].content}
      </div>
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 size-full">
        <path ref={path} fill={wipe} />
      </svg>
    </section>
  );
}
