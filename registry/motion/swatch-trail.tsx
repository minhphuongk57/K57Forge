"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

export interface SwatchTrailProps {
  children?: ReactNode;
  prompt?: string;
  surface?: string;
  ink?: string;
  first?: string;
  second?: string;
  third?: string;
  size?: number;
  radius?: number;
  /** Distance the pointer travels between two swatches. */
  spacing?: number;
  /** Milliseconds a swatch stays on the table. */
  life?: number;
  throwing?: number;
}

/** The pointer deals paint swatches as it moves. They land with a spin, rest, then fall away. */
export function SwatchTrail({
  children,
  prompt = "Move across the table",
  surface = "#dfe6e3",
  ink = "#21302b",
  first = "#e4572e",
  second = "#17608a",
  third = "#f3a712",
  size = 130,
  radius = 6,
  spacing = 70,
  life = 900,
  throwing = 0.5,
}: SwatchTrailProps) {
  const layer = useRef<HTMLDivElement>(null);
  const state = useRef({ x: 0, y: 0, count: 0, started: false });

  function deal(x: number, y: number, dx: number, dy: number) {
    const host = layer.current;
    if (!host || host.childElementCount > 40) return;
    const colors = [first, second, third];
    const i = state.current.count++;
    const el = document.createElement("div");
    const chip = document.createElement("div");
    const name = document.createElement("div");
    Object.assign(el.style, { position: "absolute", left: `${x - size / 2}px`, top: `${y - size * 0.62}px`, width: `${size}px`, height: `${size * 1.24}px`, background: "#fff", borderRadius: `${radius}px`, padding: `${size * 0.06}px`, boxShadow: "0 10px 24px -10px #0007" });
    Object.assign(chip.style, { background: `color-mix(in oklab, ${colors[i % 3]}, ${colors[(i + 1) % 3]} ${(i * 17) % 50}%)`, height: "80%", borderRadius: `${Math.max(0, radius - 3)}px` });
    Object.assign(name.style, { font: `600 ${size * 0.1}px/2.2 ui-monospace, monospace`, color: "#222" });
    name.textContent = `KF ${String(100 + ((i * 37) % 900))}`;
    el.append(chip, name);
    host.append(el);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spin = Math.sin(i * 2.4) * 16;
    const rest = `translate(${dx * throwing}px, ${dy * throwing}px) rotate(${spin}deg)`;
    el.animate(
      still
        ? { opacity: [0, 1, 1, 0] }
        : [
            { transform: `rotate(${spin - 40}deg) scale(.3)`, opacity: 0, easing: "cubic-bezier(.15,1.2,.3,1)" },
            { transform: `${rest} scale(1)`, opacity: 1, offset: 0.35 },
            { transform: `${rest} scale(1)`, opacity: 1, offset: 0.65, easing: "cubic-bezier(.6,0,.9,.4)" },
            { transform: `${rest} translateY(90px) scale(.7)`, opacity: 0 },
          ],
      { duration: life + 700, fill: "both" },
    ).finished.then(() => el.remove(), () => el.remove());
  }

  function move(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const s = state.current;
    const dx = x - s.x;
    const dy = y - s.y;
    if (s.started && Math.hypot(dx, dy) < spacing) return;
    deal(x, y, s.started ? dx : 0, s.started ? dy : 0);
    Object.assign(s, { x, y, started: true });
  }

  useEffect(() => {
    const host = layer.current;
    return () => host?.replaceChildren();
  }, []);

  return (
    <section onPointerMove={move} className="relative isolate grid size-full min-h-96 place-items-center overflow-hidden" style={{ background: surface, color: ink }}>
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0" />
      {children ?? <p className="pointer-events-none text-center text-[clamp(2rem,7vw,5.5rem)] leading-none font-semibold tracking-tight">{prompt}</p>}
    </section>
  );
}
