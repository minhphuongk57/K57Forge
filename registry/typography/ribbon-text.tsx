"use client";

import { useEffect, useId, useRef } from "react";

export interface RibbonTextProps {
  text?: string;
  ribbon?: string;
  ink?: string;
  fontSize?: number;
  thickness?: number;
  /** Height of the waves at rest. */
  wave?: number;
  /** How far the pointer pulls the ribbon. */
  tug?: number;
  speed?: number;
}

const W = 1200;
const H = 600;
const POINTS = 7;

/** Text running along a ribbon that sags, waves, and gets tugged about by the pointer. */
export function RibbonText({
  text = "Cut on the bias, hemmed by hand ✂ ",
  ribbon = "#f05a7e",
  ink = "#3a0514",
  fontSize = 62,
  thickness = 104,
  wave = 70,
  tug = 150,
  speed = 1,
}: RibbonTextProps) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const live = useRef({ wave, tug, speed });

  useEffect(() => {
    live.current = { wave, tug, speed };
  });

  useEffect(() => {
    const el = svg.current!;
    const path = el.querySelector("path")!;
    const label = el.querySelector("textPath")!;
    const run = label.querySelector("tspan")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: W / 2, y: H / 2, on: 0, pull: 0 };
    let time = 0;
    let last = 0;
    let frame = 0;
    let visible = false;

    const tick = (now: number) => {
      const o = live.current;
      time += Math.min(0.05, (now - last) / 1000) * o.speed;
      last = now;
      pointer.pull += (pointer.on - pointer.pull) * 0.08;
      const pts = Array.from({ length: POINTS }, (_, i) => {
        const x = -120 + (i * (W + 240)) / (POINTS - 1);
        const rest = H / 2 + Math.sin(time * 0.9 + i * 1.15) * o.wave + Math.sin(time * 0.5 + i * 0.6) * o.wave * 0.5;
        const near = Math.exp(-(((x - pointer.x) / 230) ** 2)) * pointer.pull;
        const reach = Math.max(-o.tug, Math.min(o.tug, pointer.y - rest));
        return [x, rest + reach * near] as const;
      });
      // Catmull-Rom through the points, written as cubic segments.
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let i = 0; i < POINTS - 1; i++) {
        const [p0, p1, p2, p3] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
        d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
      }
      path.setAttribute("d", d);
      const phrase = run.getComputedTextLength() || W;
      label.setAttribute("startOffset", String(-((time * 70) % phrase)));
      frame = visible && !still ? requestAnimationFrame(tick) : 0;
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      pointer.x = ((e.clientX - box.left) / box.width) * W;
      pointer.y = ((e.clientY - box.top) / box.height) * H;
      pointer.on = 1;
    };
    const leave = () => (pointer.on = 0);
    seen.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [text, fontSize]);

  return (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={text.trim()} className="block w-full overflow-hidden select-none">
      <path id={id} fill="none" stroke={ribbon} strokeWidth={thickness} strokeLinejoin="round" />
      <text aria-hidden fontSize={fontSize} fontWeight={700} fill={ink} dominantBaseline="central" letterSpacing="-0.02em" style={{ whiteSpace: "pre" }}>
        <textPath href={`#${id}`}>
          {Array.from({ length: 5 }, (_, i) => (
            <tspan key={i}>{text}</tspan>
          ))}
        </textPath>
      </text>
    </svg>
  );
}
