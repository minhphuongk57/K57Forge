"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface FolderTab {
  label: string;
  title: string;
  body: ReactNode;
}

export interface FolderTabsProps {
  tabs?: FolderTab[];
  paper?: string;
  back?: string;
  ink?: string;
  accent?: string;
  radius?: number;
  width?: number;
  /** Spring stiffness of the moving tab. */
  stiffness?: number;
}

const sampleTabs: FolderTab[] = [
  { label: "Brief", title: "What the client asked for", body: "A ticketing page that sells out a 300-seat venue without looking like every other ticketing page." },
  { label: "Research", title: "What we found out", body: "Seven in ten buyers arrive from a friend’s message, on a phone, already knowing the date. They only need the price and the door time." },
  { label: "Delivery", title: "What we handed over", body: "One page, two templates and a poster generator the venue staff run themselves on Mondays." },
];

/** Tabs cut like a manila folder: the active tab is part of the sheet, and the cut-out slides between labels. */
export function FolderTabs({
  tabs = sampleTabs,
  paper = "#fdf6e3",
  back = "#d9b25f",
  ink = "#2a2213",
  accent = "#a3341f",
  radius = 14,
  width = 520,
  stiffness = 420,
}: FolderTabsProps) {
  const [active, setActive] = useState(0);
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness, damping: 34 };

  function key(event: KeyboardEvent) {
    const last = tabs.length - 1;
    const next = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  }

  return (
    <div className="max-w-full p-3 shadow-[0_24px_40px_-24px_#0008]" style={{ width, color: ink, background: back, borderRadius: radius + 6 }}>
      <div role="tablist" aria-label="Project folder" onKeyDown={key} className="relative flex px-4">
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-panel`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className="relative cursor-pointer px-5 pt-3 pb-3 text-[15px] font-semibold focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-4"
            style={{ outlineColor: accent }}
          >
            {active === i && (
              <motion.span
                layoutId={`${id}-sheet`}
                transition={spring}
                aria-hidden
                className="absolute inset-0"
                style={{ background: paper, borderTopLeftRadius: radius, borderTopRightRadius: radius }}
              >
                {[0, 1].map((side) => (
                  <span
                    key={side}
                    className="absolute bottom-0"
                    style={{
                      width: radius,
                      height: radius,
                      [side ? "left" : "right"]: "calc(100% - 0.5px)",
                      background: `radial-gradient(circle at ${side ? "100%" : "0"} 0, transparent ${radius - 0.5}px, ${paper} ${radius}px)`,
                    }}
                  />
                ))}
              </motion.span>
            )}
            <span className="relative">{tab.label}</span>
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        tabIndex={0}
        className="relative overflow-hidden p-7 focus-visible:outline-2"
        style={{ background: paper, borderRadius: radius, outlineColor: accent }}
      >
        <motion.div key={active} initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
          <h3 className="text-2xl font-semibold tracking-tight" style={{ color: accent }}>{tabs[active].title}</h3>
          <div className="mt-3 max-w-[46ch] leading-relaxed">{tabs[active].body}</div>
        </motion.div>
      </div>
    </div>
  );
}
