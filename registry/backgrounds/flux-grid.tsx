"use client";

import { useEffect, useRef, type ReactNode } from "react";

export interface FluxGridProps {
  children?: ReactNode;
  field?: string;
  needle?: string;
  charged?: string;
  spacing?: number;
  length?: number;
  weight?: number;
  /** Radius around the pointer where needles are charged, in pixels. */
  reach?: number;
  /** How quickly needles swing round. Low values overshoot for longer. */
  damping?: number;
}

/** A field of compass needles. They swing toward the pointer as if it were a magnet, with real inertia. */
export function FluxGrid({
  children,
  field = "#e6e9ef",
  needle = "#8d98ab",
  charged = "#d02f55",
  spacing = 34,
  length = 24,
  weight = 2.5,
  reach = 260,
  damping = 0.12,
}: FluxGridProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ needle, charged, length, weight, reach, damping });

  useEffect(() => {
    live.current = { needle, charged, length, weight, reach, damping };
  });

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0;
    let rows = 0;
    let angle = new Float32Array(0);
    let spin = new Float32Array(0);
    let frame = 0;
    let visible = false;
    let touched = -1e9;
    const pointer = { x: 0, y: 0 };

    const draw = (now: number) => {
      const o = live.current;
      const { clientWidth: w, clientHeight: h } = canvas;
      if (now - touched > 4000) {
        // Nobody is here: let a slow orbit keep the field alive.
        pointer.x += (w * (0.5 + 0.32 * Math.cos(now / 2600)) - pointer.x) * 0.03;
        pointer.y += (h * (0.5 + 0.3 * Math.sin(now / 1900)) - pointer.y) * 0.03;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      const ox = (w - (cols - 1) * spacing) / 2;
      const oy = (h - (rows - 1) * spacing) / 2;
      for (let i = 0; i < angle.length; i++) {
        const x = ox + (i % cols) * spacing;
        const y = oy + Math.floor(i / cols) * spacing;
        const dx = pointer.x - x;
        const dy = pointer.y - y;
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / o.reach);
        // Needles have two ends, so they never need to turn more than a quarter.
        let turn = (Math.atan2(dy, dx) - angle[i]) % Math.PI;
        if (turn > Math.PI / 2) turn -= Math.PI;
        if (turn < -Math.PI / 2) turn += Math.PI;
        spin[i] = (spin[i] + turn * (0.012 + near * 0.06)) * (1 - o.damping);
        angle[i] += still ? turn : spin[i];
        const half = (o.length / 2) * (0.45 + near * 0.75);
        const cx = Math.cos(angle[i]) * half;
        const cy = Math.sin(angle[i]) * half;
        ctx.strokeStyle = near > 0.02 ? `color-mix(in oklab, ${o.charged} ${Math.round(near * 130)}%, ${o.needle})` : o.needle;
        ctx.lineWidth = o.weight * (0.7 + near * 0.8);
        ctx.beginPath();
        ctx.moveTo(x - cx, y - cy);
        ctx.lineTo(x + cx, y + cy);
        ctx.stroke();
      }
      frame = visible && !still ? requestAnimationFrame(draw) : 0;
    };

    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      cols = Math.ceil(canvas.clientWidth / spacing) + 1;
      rows = Math.ceil(canvas.clientHeight / spacing) + 1;
      angle = new Float32Array(cols * rows);
      spin = new Float32Array(cols * rows);
      if (!frame) draw(performance.now());
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      touched = performance.now();
      if (still) draw(touched);
    };
    resize.observe(canvas);
    seen.observe(canvas);
    addEventListener("pointermove", move, { passive: true });
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", move);
    };
  }, [spacing]);

  return (
    <div className="relative isolate size-full min-h-80 overflow-hidden" style={{ background: field }}>
      <canvas ref={ref} aria-hidden className="absolute inset-0 -z-10 size-full" />
      {children}
    </div>
  );
}
