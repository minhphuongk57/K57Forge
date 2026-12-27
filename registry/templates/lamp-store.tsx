"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface LampProduct {
  id: string;
  name: string;
  price: number;
  note: string;
  shape: "dome" | "globe" | "cone" | "drum";
}

export interface LampStoreProps {
  brand?: string;
  tagline?: string;
  products?: LampProduct[];
  currency?: string;
  wall?: string;
  shade?: string;
  light?: string;
  ink?: string;
  /** Brightness of a lamp that is switched on. */
  glow?: number;
  duration?: number;
}

const sampleProducts: LampProduct[] = [
  { id: "dome", name: "Lille", price: 148, note: "Spun aluminium, 32 cm", shape: "dome" },
  { id: "globe", name: "Maan", price: 96, note: "Hand-blown opal glass, 22 cm", shape: "globe" },
  { id: "cone", name: "Vink", price: 124, note: "Folded steel, 28 cm", shape: "cone" },
  { id: "drum", name: "Trom", price: 172, note: "Linen over brass, 40 cm", shape: "drum" },
];

const shapes = {
  dome: "M20 96 C20 50 52 34 80 34 C108 34 140 50 140 96 Z",
  globe: "M80 32 a36 36 0 1 0 .01 0 Z",
  cone: "M68 32 H92 L134 100 H26 Z",
  drum: "M28 44 H132 V98 H28 Z",
};

/** A lamp shop where the products do the lighting. Pull a cord to switch one on, and the page brightens with it. */
export function LampStore({
  brand = "Nachtlicht",
  tagline = "Pull a cord. Keep the one you like.",
  products = sampleProducts,
  currency = "€",
  wall = "#23303f",
  shade = "#e0574a",
  light = "#ffd98a",
  ink = "#f7efe0",
  glow = 0.8,
  duration = 450,
}: LampStoreProps) {
  const [on, setOn] = useState<string[]>([products[1]?.id ?? products[0].id]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const drawer = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = products.reduce((sum, p) => sum + p.price * (cart[p.id] ?? 0), 0);
  const change = (id: string, by: number) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + by) }));

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2600);
    return () => clearTimeout(timer);
  }, [message]);

  const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--light)";

  return (
    <div
      className="relative isolate flex min-h-full flex-col overflow-hidden transition-colors motion-reduce:transition-none"
      style={{ "--light": light, color: ink, transitionDuration: `${duration}ms`, background: `color-mix(in oklab, ${light} ${on.length * glow * 5}%, ${wall})` } as CSSProperties}
    >
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-4 px-5 py-6 md:px-10">
        <p className="m-0 text-2xl font-semibold tracking-tight">{brand}</p>
        <button type="button" onClick={() => drawer.current?.showModal()} className={`cursor-pointer rounded-full border-[1.5px] border-current px-5 py-2.5 font-semibold ${focus}`}>
          Basket, {count} {count === 1 ? "lamp" : "lamps"}
        </button>
      </header>

      <main className="flex flex-1 flex-col">
        <h1 className="m-0 px-5 text-[clamp(2.4rem,6.2vw,5.6rem)] leading-[.95] font-semibold tracking-[-.04em] md:px-10">{tagline}</h1>
        <ul className="m-0 grid flex-1 list-none grid-cols-2 gap-x-4 gap-y-10 p-0 px-5 pb-12 md:px-10 lg:grid-cols-4">
          {products.map((p, i) => {
            const lit = on.includes(p.id);
            return (
              <li key={p.id} className="flex flex-col">
                <div className="relative flex-1" style={{ minHeight: 260 }}>
                  <span aria-hidden className={`absolute left-1/2 -z-10 w-0.5 -translate-x-1/2 bg-black/60 lg:-top-[60vh] ${i > 1 ? "-top-8" : "-top-[60vh]"}`} style={{ bottom: `calc(100% - ${56 + (i % 2) * 38}px)` }} />
                  <button
                    type="button"
                    aria-pressed={lit}
                    aria-label={`${p.name} lamp`}
                    onClick={() => setOn(lit ? on.filter((id) => id !== p.id) : [...on, p.id])}
                    className={`group absolute left-1/2 w-full max-w-56 -translate-x-1/2 cursor-pointer ${focus}`}
                    style={{ top: 24 + (i % 2) * 38 }}
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[260%] -translate-x-1/2 -translate-y-[38%] rounded-full transition-opacity motion-reduce:transition-none"
                      style={{ opacity: lit ? glow : 0, transitionDuration: `${duration}ms`, background: `radial-gradient(closest-side, ${light}, color-mix(in srgb, ${light} 35%, transparent) 38%, transparent)`, clipPath: p.shape === "globe" ? undefined : "polygon(36% 40%, 64% 40%, 100% 100%, 0 100%)" }}
                    />
                    <svg viewBox="0 0 160 170" className="block w-full" aria-hidden>
                      <path d="M74 18 h12 v18 h-12z" fill="#15181c" />
                      {p.shape !== "globe" && <ellipse cx="80" cy="98" rx="17" ry="13" fill={lit ? "#fffbe8" : "#8d8a80"} />}
                      <path d={shapes[p.shape]} style={{ transition: `fill ${duration}ms` }} fill={p.shape === "globe" ? (lit ? `color-mix(in oklab, ${light} 45%, #fff)` : "#a9acab") : lit ? `color-mix(in oklab, ${light} 22%, ${shade})` : `color-mix(in oklab, ${shade} 82%, #000)`} />
                      <g className="transition-transform duration-150 group-active:translate-y-2">
                        <path d="M106 100 V146" stroke={ink} strokeWidth="1.5" />
                        <circle cx="106" cy="150" r="5" fill={ink} />
                      </g>
                    </svg>
                  </button>
                </div>
                <h2 className="m-0 text-2xl font-semibold tracking-tight">{p.name}</h2>
                <p className="m-0 mt-1 min-h-[3em] sm:min-h-0">{p.note}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-lg font-semibold tabular-nums">{currency}{p.price}</span>
                  <button
                    type="button"
                    onClick={() => {
                      change(p.id, 1);
                      setMessage(`${p.name} is in your basket.`);
                    }}
                    className={`cursor-pointer rounded-full px-4 py-2 font-semibold hover:brightness-90 ${focus}`}
                    style={{ background: ink, color: wall }}
                  >
                    Add<span className="sr-only"> {p.name}</span> to basket
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </main>

      <p role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-30 m-0 text-center">
        {message && <span className="rounded-full px-5 py-3 font-semibold shadow-xl" style={{ background: ink, color: wall }}>{message}</span>}
      </p>

      <dialog ref={drawer} aria-label="Basket" onClick={(e) => e.target === e.currentTarget && drawer.current?.close()} className="mt-0 mr-0 mb-0 ml-auto h-dvh max-h-none w-full max-w-md backdrop:bg-black/60" style={{ background: ink, color: wall }}>
        <div className="flex h-full flex-col p-7">
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-3xl font-semibold tracking-tight">Basket</h2>
            <button type="button" onClick={() => drawer.current?.close()} className="cursor-pointer underline underline-offset-4">Close</button>
          </div>
          <ul className="m-0 mt-8 flex-1 list-none overflow-auto p-0">
            {products.filter((p) => cart[p.id]).map((p) => (
              <li key={p.id} className="flex items-center gap-4 border-b border-current/25 py-4">
                <span className="flex-1 text-lg font-semibold">{p.name}</span>
                <button type="button" aria-label={`Remove one ${p.name}`} onClick={() => change(p.id, -1)} className="size-9 cursor-pointer rounded-full border-[1.5px] border-current">−</button>
                <span className="w-5 text-center tabular-nums">{cart[p.id]}</span>
                <button type="button" aria-label={`Add one ${p.name}`} onClick={() => change(p.id, 1)} className="size-9 cursor-pointer rounded-full border-[1.5px] border-current">+</button>
                <span className="w-16 text-right tabular-nums">{currency}{p.price * cart[p.id]}</span>
              </li>
            ))}
            {!count && <li className="text-lg">Nothing here yet. Add a lamp and it will show up with its price.</li>}
          </ul>
          <button type="button" disabled={!count} className="mt-6 cursor-pointer rounded-full py-4 text-lg font-semibold disabled:cursor-default disabled:opacity-50" style={{ background: wall, color: ink }}>
            Check out, {currency}{total}
          </button>
        </div>
      </dialog>
    </div>
  );
}
