"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export interface DeskHomepageProps {
  name?: string;
  intro?: string;
  now?: string;
  email?: string;
  desk?: string;
  paper?: string;
  note?: string;
  ink?: string;
  accent?: string;
  /** How carelessly the papers are placed, from 0 to 2. */
  mess?: number;
  radius?: number;
}

interface PaperProps {
  id: string;
  title: string;
  at: CSSProperties;
  tilt: number;
  color: string;
  radius: number;
  order: number;
  raise: (id: string) => void;
  children: ReactNode;
}

/** A sheet you can drag, or move with the arrow keys once its handle is focused. */
function Paper({ id, title, at, tilt, color, radius, order, raise, children }: PaperProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number } | null>(null);

  function down(event: PointerEvent<HTMLElement>) {
    raise(id);
    if ((event.target as HTMLElement).closest("a")) return;
    if (!matchMedia("(min-width: 800px)").matches) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX - offset.x, y: event.clientY - offset.y };
  }
  function key(event: KeyboardEvent) {
    const move = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[event.key];
    if (!move) return;
    event.preventDefault();
    raise(id);
    setOffset((o) => ({ x: o.x + move[0], y: o.y + move[1] }));
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      onPointerDown={down}
      onPointerMove={(e) => start.current && setOffset({ x: e.clientX - start.current.x, y: e.clientY - start.current.y })}
      onPointerUp={() => (start.current = null)}
      onPointerCancel={() => (start.current = null)}
      onFocus={() => raise(id)}
      className="kf-paper group p-6 md:cursor-grab md:touch-none md:active:cursor-grabbing"
      style={{ ...at, zIndex: order, background: color, borderRadius: radius, "--tilt": `${tilt}deg`, "--x": `${offset.x}px`, "--y": `${offset.y}px` } as CSSProperties}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={`${id}-title`} className="m-0 text-xl font-semibold tracking-tight">{title}</h2>
        <button type="button" onKeyDown={key} aria-label={`Move “${title}” with the arrow keys`} className="hidden cursor-grab opacity-50 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 md:block">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>{[3, 8, 13].flatMap((y) => [5, 11].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" />))}</svg>
        </button>
      </div>
      <div className="mt-3 leading-relaxed">{children}</div>
    </section>
  );
}

const css = `
.kf-desk a{color:var(--accent);font-weight:600;text-underline-offset:.25em}
.kf-desk :is(a,button):focus-visible{outline:2.5px solid var(--accent);outline-offset:3px}
.kf-paper{box-shadow:0 1px 0 #0002,0 16px 28px -16px #0008}
@media (min-width:800px){
.kf-desk-top{position:relative;min-height:max(100svh,760px)}
.kf-paper{position:absolute;transform:translate(var(--x),var(--y)) rotate(var(--tilt));transition:box-shadow .2s,rotate .2s;user-select:none}
.kf-paper:active{box-shadow:0 34px 44px -20px #0009;rotate:-1deg}}
@media (max-width:799px){.kf-desk-top{display:grid;gap:1rem;padding:1.25rem}.kf-paper{width:auto!important}}
@media (prefers-reduced-motion:reduce){.kf-paper{transition:none}}
`;

const writing = [
  ["Why I stopped using a second monitor", "March"],
  ["Notes on naming things in two languages", "January"],
  ["A small tool for counting birds", "November"],
];

/** A personal site laid out as papers on a desk. Visitors can shuffle them around while they read. */
export function DeskHomepage({
  name = "Mai Dao",
  intro = "I build maps for hospitals, so that nobody has to ask where radiology is twice.",
  now = "Learning to repair accordions. Reading about lighthouses. Not looking for work until autumn.",
  email = "mai@example.com",
  desk = "#7a9a8c",
  paper = "#fbf8f0",
  note = "#f6d76b",
  ink = "#1d2b26",
  accent = "#b2321f",
  mess = 1,
  radius = 3,
}: DeskHomepageProps) {
  const [stack, setStack] = useState(["now", "photo", "work", "writing", "hello"]);
  const raise = (id: string) => setStack((s) => (s.at(-1) === id ? s : [...s.filter((x) => x !== id), id]));
  const sheet = (id: string, tilt: number) => ({ id, tilt: tilt * mess, radius, raise, order: stack.indexOf(id) + 1 });

  return (
    <main className="kf-desk min-h-full overflow-hidden" style={{ background: desk, color: ink, "--accent": accent } as CSSProperties}>
      <style href="kf-desk-homepage" precedence="default">
        {css}
      </style>
      <h1 className="sr-only">{name}</h1>
      <div className="kf-desk-top">
        <Paper {...sheet("hello", -1.6)} title={`Hello, I’m ${name}`} color={paper} at={{ left: "7%", top: "11%", width: "min(46%, 620px)" }}>
          <p className="m-0 mt-5 text-[clamp(1.7rem,3.3vw,3rem)] leading-[1.08] font-medium tracking-tight text-balance">{intro}</p>
          <p className="mt-6 mb-1"><a href={`mailto:${email}`}>{email}</a></p>
        </Paper>
        <Paper {...sheet("photo", 4)} title="Me, avoiding the camera" color="#ffffff" at={{ right: "8%", top: "7%", width: 290 }}>
          <svg viewBox="0 0 240 200" className="block w-full" role="img" aria-label="A drawing of a person behind a large potted plant">
            <rect width="240" height="200" fill={note} />
            <circle cx="132" cy="80" r="30" fill="#c98b62" />
            <path d="M100 78c-4-40 66-46 66 2-14-16-46-18-66-2z" fill={ink} />
            <path d="M74 200c2-60 28-84 58-84s56 24 58 84z" fill={accent} />
            <g fill="none" stroke={desk} strokeWidth="13" strokeLinecap="round"><path d="M96 170c-8-50-40-66-62-62M98 168c0-60-14-94-34-108M102 168c4-54 18-84 42-96M104 170c14-34 30-48 60-48" /></g>
            <path d="M70 160h62l-8 40H78z" fill={ink} />
          </svg>
        </Paper>
        <Paper {...sheet("work", 1.4)} title="Things I made" color={paper} at={{ right: "5%", bottom: "9%", width: "min(31%, 440px)" }}>
          <ul className="m-0 grid list-none gap-3 p-0">
            <li><a href="#wayfinding">Wayfinding for St. Olav</a><br />Signs and a map for 41 wards. Missed appointments fell by a fifth.</li>
            <li><a href="#tides">Tide table for one beach</a><br />Prints itself every Sunday at the ice-cream stand.</li>
          </ul>
        </Paper>
        <Paper {...sheet("writing", -2.4)} title="Writing" color={paper} at={{ left: "33%", bottom: "7%", width: "min(28%, 370px)" }}>
          <ul className="m-0 grid list-none gap-2 p-0">
            {writing.map(([title, month]) => (
              <li key={title} className="flex justify-between gap-4"><a href="#writing">{title}</a><span>{month}</span></li>
            ))}
          </ul>
        </Paper>
        <Paper {...sheet("now", 3)} title="Now" color={note} at={{ left: "5%", bottom: "8%", width: 250 }}>
          <p className="m-0">{now}</p>
        </Paper>
      </div>
    </main>
  );
}
