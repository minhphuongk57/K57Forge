"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export interface RotaryDialProps {
  label?: string;
  unit?: string;
  value?: number;
  min?: number;
  max?: number;
  accent?: string;
  metal?: string;
  ink?: string;
  size?: number;
  /** Number of marks around the dial. */
  ticks?: number;
  onChange?: (value: number) => void;
}

const SWEEP = 270;

/** A machined knob. Drag around it, scroll the arrow keys, or press Home and End. */
export function RotaryDial({
  label = "Furnace",
  unit = "°C",
  value = 640,
  min = 0,
  max = 1200,
  accent = "#e4572e",
  metal = "#3a4348",
  ink = "#1b2226",
  size = 240,
  ticks = 41,
  onChange,
}: RotaryDialProps) {
  const [current, setCurrent] = useState(value);
  const lastAngle = useRef<number | null>(null);
  const exact = useRef(value);

  const ratio = (current - min) / (max - min || 1);
  const angle = -SWEEP / 2 + ratio * SWEEP;

  function commit(next: number) {
    exact.current = Math.min(max, Math.max(min, next));
    const rounded = Math.round(exact.current);
    setCurrent(rounded);
    onChange?.(rounded);
  }

  function pointerAngle(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    return (Math.atan2(y, x) * 180) / Math.PI;
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (lastAngle.current === null) return;
    const next = pointerAngle(event);
    // Relative turning: the knob never jumps to the pointer.
    const delta = ((next - lastAngle.current + 540) % 360) - 180;
    lastAngle.current = next;
    commit(exact.current + (delta / SWEEP) * (max - min));
  }

  function key(event: KeyboardEvent) {
    const step = (max - min) / 100;
    const moves: Record<string, number> = {
      ArrowUp: current + step,
      ArrowRight: current + step,
      ArrowDown: current - step,
      ArrowLeft: current - step,
      PageUp: current + step * 10,
      PageDown: current - step * 10,
      Home: min,
      End: max,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    commit(moves[event.key]);
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={`${current}${unit}`}
      onKeyDown={key}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        lastAngle.current = pointerAngle(e);
      }}
      onPointerMove={drag}
      onPointerUp={() => (lastAngle.current = null)}
      onPointerCancel={() => (lastAngle.current = null)}
      className="relative grid cursor-grab touch-none place-items-center rounded-full select-none focus-visible:outline-3 focus-visible:outline-offset-4 active:cursor-grabbing"
      style={{ width: size, height: size, color: ink, outlineColor: accent }}
    >
      {Array.from({ length: ticks }, (_, i) => {
        const at = i / (ticks - 1);
        const lit = at <= ratio + 0.0001;
        const major = i % 5 === 0;
        return (
          <span
            key={i}
            aria-hidden
            className="absolute top-0 left-1/2 h-1/2 origin-bottom transition-colors duration-150"
            style={{ rotate: `${-SWEEP / 2 + at * SWEEP}deg`, color: lit ? accent : ink, opacity: lit ? 1 : 0.35 }}
          >
            <span className="block w-0.5 -translate-x-1/2 bg-current" style={{ height: size * (major ? 0.075 : 0.045) }} />
          </span>
        );
      })}
      <div
        aria-hidden
        className="absolute rounded-full"
        style={{
          inset: size * 0.13,
          background: `conic-gradient(from 20deg, #fff4, #0002 12%, #fff3 25%, #0003 40%, #fff4 52%, #0002 64%, #fff3 78%, #0003 90%, #fff4), ${metal}`,
          boxShadow: `0 ${size * 0.05}px ${size * 0.1}px #0006, inset 0 1px 1px #fff8, inset 0 -2px 3px #0007`,
        }}
      />
      <div aria-hidden className="absolute" style={{ inset: size * 0.13, rotate: `${angle}deg` }}>
        <span
          className="absolute top-[6%] left-1/2 h-[16%] w-[4%] -translate-x-1/2 rounded-full"
          style={{ background: accent, boxShadow: `0 0 ${size * 0.05}px ${accent}` }}
        />
      </div>
      <div
        className="relative grid place-items-center rounded-full text-center text-white"
        style={{ width: size * 0.42, height: size * 0.42, background: metal, boxShadow: "inset 0 3px 8px #000a, 0 1px 0 #fff4" }}
      >
        <span className="leading-tight">
          <span className="block font-semibold tabular-nums" style={{ fontSize: size * 0.115 }}>
            {current}
            <span className="font-normal opacity-70" style={{ fontSize: size * 0.055 }}>{unit}</span>
          </span>
          <span className="block opacity-80" style={{ fontSize: size * 0.05 }}>{label}</span>
        </span>
      </div>
    </div>
  );
}
