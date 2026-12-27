"use client";

import { useEffect, useRef, useState } from "react";

export interface TensionSliderProps {
  label?: string;
  min?: number;
  max?: number;
  value?: number;
  accent?: string;
  ink?: string;
  width?: number;
  /** Thickness of the string in pixels. */
  stroke?: number;
  /** How far the string is pulled down at the handle. */
  tension?: number;
  /** How long the string keeps ringing after release. */
  ring?: number;
  onChange?: (value: number) => void;
}

/** A range input drawn as a taut string. Grab it and it bends; let go and it rings. */
export function TensionSlider({
  label = "Tension",
  min = 0,
  max = 100,
  value = 62,
  accent = "#c2410c",
  ink = "#1b2226",
  width = 380,
  stroke = 3,
  tension = 34,
  ring = 0.9,
  onChange,
}: TensionSliderProps) {
  const [current, setCurrent] = useState(value);
  const string = useRef<SVGPathElement>(null);
  const played = useRef<SVGPathElement>(null);
  const handle = useRef<SVGCircleElement>(null);
  const sim = useRef({ y: 0, v: 0, held: false, wake: () => {} });

  const pad = 16;
  const mid = tension + pad;
  const height = mid * 2;
  const x = pad + ((current - min) / (max - min || 1)) * (width - pad * 2);

  useEffect(() => {
    const s = sim.current;
    let frame = 0;
    const draw = () => {
      const y = mid + s.y;
      const lx = pad + (x - pad) / 2;
      const rx = x + (width - pad - x) / 2;
      const left = `M${pad} ${mid} C${lx} ${mid} ${lx} ${y} ${x} ${y}`;
      played.current?.setAttribute("d", left);
      string.current?.setAttribute("d", `${left} C${rx} ${y} ${rx} ${mid} ${width - pad} ${mid}`);
      handle.current?.setAttribute("cx", String(x));
      handle.current?.setAttribute("cy", String(y));
    };
    const step = () => {
      const target = s.held ? tension : 0;
      s.v += (target - s.y) * (s.held ? 0.2 : 0.32);
      s.v *= s.held ? 0.7 : 0.8 + ring * 0.17;
      s.y += s.v;
      draw();
      const settled = Math.abs(s.v) < 0.05 && Math.abs(target - s.y) < 0.05;
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    s.wake = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        s.y = 0;
        draw();
      } else if (!frame) frame = requestAnimationFrame(step);
    };
    draw();
    s.wake();
    return () => cancelAnimationFrame(frame);
  }, [x, mid, width, tension, ring]);

  function hold(held: boolean) {
    sim.current.held = held;
    sim.current.wake();
  }

  return (
    <div className="inline-block max-w-full" style={{ width, color: ink }}>
      <div className="flex items-baseline justify-between px-4 text-sm font-medium">
        <span>{label}</span>
        <output className="text-2xl font-semibold tabular-nums">{current}</output>
      </div>
      <div className="relative rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2" style={{ outlineColor: accent }}>
        <svg viewBox={`0 0 ${width} ${height}`} className="pointer-events-none block w-full" fill="none" strokeWidth={stroke} aria-hidden>
          <path ref={string} stroke={ink} strokeOpacity={0.35} strokeLinecap="round" />
          <path ref={played} stroke={accent} strokeLinecap="round" />
          <circle cx={pad} cy={mid} r={5} fill={ink} />
          <circle cx={width - pad} cy={mid} r={5} fill={ink} />
          <circle ref={handle} r={11} fill={accent} />
        </svg>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          value={current}
          onChange={(e) => {
            const next = Number(e.target.value);
            setCurrent(next);
            onChange?.(next);
          }}
          onPointerDown={() => hold(true)}
          onPointerUp={() => hold(false)}
          onPointerCancel={() => hold(false)}
          onKeyUp={() => {
            sim.current.v += 5;
            sim.current.wake();
          }}
          className="absolute inset-0 size-full cursor-grab touch-none opacity-0 active:cursor-grabbing"
        />
      </div>
    </div>
  );
}
