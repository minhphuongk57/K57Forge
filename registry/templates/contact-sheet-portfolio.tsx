"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface ContactFrame {
  title: string;
  place: string;
  year: string;
  /** Image URL. Leave it out to use the generated study. */
  src?: string;
}

export interface ContactSheetPortfolioProps {
  name?: string;
  role?: string;
  email?: string;
  frames?: ContactFrame[];
  film?: string;
  edge?: string;
  marker?: string;
  tone?: string;
  frameWidth?: number;
  gap?: number;
}

const sampleFrames: ContactFrame[] = [
  { title: "Harbour, first ice", place: "Tromsø", year: "2024" },
  { title: "Two chairs left out", place: "Porto", year: "2024" },
  { title: "Night bus, last stop", place: "Glasgow", year: "2023" },
  { title: "Salt road", place: "Trapani", year: "2023" },
  { title: "The swimmer’s towel", place: "Split", year: "2023" },
  { title: "Fog over allotments", place: "Leipzig", year: "2022" },
  { title: "Window cleaner, 14th floor", place: "Rotterdam", year: "2022" },
  { title: "Moon above the depot", place: "Łódź", year: "2021" },
];

/** A small generated photograph, so the template has something to show before you add your own. */
function Study({ seed, tone }: { seed: number; tone: string }) {
  const r = (n: number) => Math.round(Math.abs((Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453) % 1) * 100) / 100;
  const horizon = 46 + r(1) * 26;
  const x = 20 + r(2) * 110;
  return (
    <svg viewBox="0 0 150 100" preserveAspectRatio="xMidYMid slice" className="block size-full" aria-hidden>
      <defs>
        <linearGradient id={`sky-${seed}`} x1="0" y1="0" x2={r(3)} y2="1">
          <stop offset="0" stopColor={`color-mix(in oklab, ${tone} ${20 + r(4) * 30}%, #0c0d0f)`} />
          <stop offset="1" stopColor={`color-mix(in oklab, ${tone} ${35 + r(5) * 30}%, #f3efe6)`} />
        </linearGradient>
        <filter id={`grain-${seed}`}><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed={seed} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 -.25" /></filter>
      </defs>
      <rect width="150" height="100" fill={`url(#sky-${seed})`} />
      <circle cx={x} cy={horizon - 12 - r(6) * 18} r={5 + r(7) * 12} fill="#fbf5e4" opacity=".88" />
      <path d={`M0 ${horizon} L${30 + r(8) * 30} ${horizon - 14 * r(9)} L${80 + r(10) * 30} ${horizon + 4} L150 ${horizon - 10 * r(11)} V100 H0Z`} fill="#17181a" opacity=".78" />
      <path d={`M${x - 3} 100 V${horizon + 8} h6 V100Z M${x + 22} 100 V${horizon - 6} h${4 + r(12) * 16} V100Z`} fill="#08090a" />
      <path d={`M0 ${horizon + 22} H150`} stroke="#f3efe6" strokeWidth=".7" opacity=".4" />
      <rect width="150" height="100" filter={`url(#grain-${seed})`} opacity=".5" />
    </svg>
  );
}

/** A photographer’s portfolio as a contact sheet. Choose a frame and it is circled, enlarged and captioned. */
export function ContactSheetPortfolio({
  name = "Runa Halvorsen",
  role = "Photographs places just after people leave them.",
  email = "runa@example.com",
  frames = sampleFrames,
  film = "#131312",
  edge = "#f0a63a",
  marker = "#e8372c",
  tone = "#7d8f96",
  frameWidth = 210,
  gap = 14,
}: ContactSheetPortfolioProps) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const reduced = useReducedMotion();
  const current = frames[active];

  useEffect(() => {
    if (!moved.current) return;
    const el = strip.current?.children[active] as HTMLElement | undefined;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  function key(event: KeyboardEvent) {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: frames.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    moved.current = true;
    setActive((next + frames.length) % frames.length);
  }

  const picture = (frame: ContactFrame, i: number) =>
    frame.src ? <img src={frame.src} alt="" className="size-full object-cover" /> : <Study seed={i + 1} tone={tone} />;

  return (
    <div className="flex min-h-full flex-col text-[#f2efe8]" style={{ background: film }}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 px-5 py-6 md:px-10">
        <h1 className="m-0 text-xl font-semibold tracking-tight">{name}</h1>
        <p className="m-0 flex-1">{role}</p>
        <a href={`mailto:${email}`} className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">{email}</a>
      </header>

      <main className="grid flex-1 content-between gap-10">
        <figure className="m-0 grid items-end gap-x-10 gap-y-4 px-5 md:grid-cols-[minmax(0,2.4fr)_1fr] md:px-10">
          <motion.div
            key={active}
            initial={reduced ? false : { opacity: 0, filter: "brightness(3) contrast(.4)" }}
            animate={{ opacity: 1, filter: "brightness(1) contrast(1)" }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="aspect-3/2 max-h-[58svh] w-full overflow-hidden"
          >
            {picture(current, active)}
          </motion.div>
          <figcaption aria-live="polite">
            <span className="block text-[clamp(2rem,3.6vw,3.6rem)] leading-[.98] font-medium tracking-tight text-balance">{current.title}</span>
            <span className="mt-4 block text-lg opacity-80">{current.place}, {current.year}</span>
          </figcaption>
        </figure>

        <div className="overflow-x-auto pt-6 pb-8 [scrollbar-color:#fff5_transparent]">
          <div ref={strip} role="listbox" aria-label="Photographs" aria-orientation="horizontal" onKeyDown={key} className="flex w-max bg-black px-5 md:px-10" style={{ gap }}>
            {frames.map((frame, i) => (
              <button
                key={frame.title}
                type="button"
                role="option"
                aria-selected={active === i}
                aria-label={`${frame.title}, ${frame.place}`}
                tabIndex={active === i ? 0 : -1}
                onClick={() => setActive(i)}
                className="group relative shrink-0 cursor-pointer text-left font-mono text-[11px] outline-none"
                style={{ width: frameWidth, color: edge }}
              >
                <span aria-hidden className="block h-3.5" style={{ margin: "7px 0", background: `repeating-linear-gradient(90deg, #f2efe8 0 11px, transparent 11px 22px)`, borderRadius: 2, opacity: 0.85 }} />
                <span className="block aspect-3/2 overflow-hidden opacity-75 transition-opacity group-hover:opacity-100 group-aria-selected:opacity-100">{picture(frame, i)}</span>
                <span className="flex justify-between py-1.5"><span>KF 400</span><span>{i + 1}A</span></span>
                <span aria-hidden className="mb-2 block h-3.5" style={{ background: `repeating-linear-gradient(90deg, #f2efe8 0 11px, transparent 11px 22px)`, borderRadius: 2, opacity: 0.85 }} />
                {active === i && (
                  <svg aria-hidden viewBox="0 0 200 160" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-2 inset-y-0 h-full w-[calc(100%+1rem)] overflow-visible">
                    <motion.path
                      d="M28 30 C80 8 172 14 188 62 C200 118 142 148 88 146 C30 144 4 112 12 68 C18 34 60 16 120 20"
                      fill="none"
                      stroke={marker}
                      strokeWidth={4}
                      strokeLinecap="round"
                      initial={reduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.55, ease: "easeInOut" }}
                    />
                  </svg>
                )}
                <span className="absolute inset-0 outline-offset-2 group-focus-visible:outline-2" />
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
