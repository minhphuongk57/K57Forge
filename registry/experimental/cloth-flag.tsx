"use client";

import { useEffect, useRef } from "react";

export interface ClothFlagProps {
  field?: string;
  emblem?: string;
  edge?: string;
  backdrop?: string;
  /** Threads aemblem. More threads fold finer and cost more. */
  threads?: number;
  wind?: number;
  weight?: number;
  /** Solver passes per frame. High values make stiff canvas, low values make silk. */
  stiffness?: number;
}

const ROWS_PER_COLUMN = 0.62;

/** Cloth on a pole, simulated thread by thread. Grab it anywhere and pull. */
export function ClothFlag({
  field = "#c2452d",
  emblem = "#f3d9a4",
  edge = "#5a1f2b",
  backdrop = "#d9e2d5",
  threads = 34,
  wind = 1,
  weight = 1,
  stiffness = 5,
}: ClothFlagProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ field, emblem, edge, backdrop, wind, weight, stiffness });

  useEffect(() => {
    live.current = { field, emblem, edge, backdrop, wind, weight, stiffness };
  });

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cols = threads;
    const rows = Math.round(threads * ROWS_PER_COLUMN);
    const n = cols * rows;
    // x, y, z now and one step ago. Depth is simulated too, so folds can be lit.
    let now = new Float32Array(n * 3);
    let before = new Float32Array(n * 3);
    let cell = 10;
    let frame = 0;
    let visible = false;
    let time = 0;
    const grip = { i: -1, x: 0, y: 0 };

    const link = (a: number, b: number, length: number) => {
      const dx = now[b * 3] - now[a * 3];
      const dy = now[b * 3 + 1] - now[a * 3 + 1];
      const dz = now[b * 3 + 2] - now[a * 3 + 2];
      const distance = Math.hypot(dx, dy, dz) || 1;
      const push = ((distance - length) / distance) * 0.5;
      const pinnedA = a % cols === 0;
      const pinnedB = b % cols === 0;
      if (!pinnedA) {
        const k = pinnedB ? push * 2 : push;
        now[a * 3] += dx * k;
        now[a * 3 + 1] += dy * k;
        now[a * 3 + 2] += dz * k;
      }
      if (!pinnedB) {
        const k = pinnedA ? push * 2 : push;
        now[b * 3] -= dx * k;
        now[b * 3 + 1] -= dy * k;
        now[b * 3 + 2] -= dz * k;
      }
    };

    const step = () => {
      const o = live.current;
      time += 1 / 60;
      const gust = o.wind * cell * (0.018 + 0.012 * Math.sin(time * 0.7) + 0.008 * Math.sin(time * 2.3));
      for (let i = 0; i < n; i++) {
        if (i % cols === 0) continue;
        const c = i % cols;
        const r = (i / cols) | 0;
        const flutter = Math.sin(c * 0.42 - time * 7 + r * 0.16) + Math.sin(c * 0.21 - time * 4.1 - r * 0.24) * 0.8;
        const force = [gust, o.weight * cell * 0.007 + flutter * gust * 0.16, flutter * gust * 1.1];
        for (let k = 0; k < 3; k++) {
          const at = i * 3 + k;
          const v = (now[at] - before[at]) * 0.985;
          before[at] = now[at];
          now[at] += v + force[k];
        }
      }
      for (let pass = 0; pass < o.stiffness; pass++) {
        for (let i = 0; i < n; i++) {
          if (i % cols < cols - 1) link(i, i + 1, cell);
          if (i + cols < n) link(i, i + cols, cell);
        }
        if (grip.i > 0) {
          now[grip.i * 3] += (grip.x - now[grip.i * 3]) * 0.5;
          now[grip.i * 3 + 1] += (grip.y - now[grip.i * 3 + 1]) * 0.5;
        }
      }
    };

    const draw = () => {
      const o = live.current;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.fillStyle = o.backdrop;
      ctx.fillRect(0, 0, w, h);
      const px = now[0];
      const pole = ctx.createLinearGradient(px - cell * 0.5, 0, px + cell * 0.1, 0);
      pole.addColorStop(0, "#6b6158");
      pole.addColorStop(0.4, "#e8e0d4");
      pole.addColorStop(1, "#5a5048");
      ctx.fillStyle = pole;
      ctx.fillRect(px - cell * 0.5, now[1] - cell * 1.6, cell * 0.55, h);
      for (let r = 0; r < rows - 1; r++)
        for (let c = 0; c < cols - 1; c++) {
          const i = (r * cols + c) * 3;
          const j = i + 3;
          const k = i + cols * 3;
          const l = k + 3;
          const slope = (now[j + 2] - now[i + 2] + now[l + 2] - now[k + 2]) / (2 * cell);
          const u = c / (cols - 1);
          const v = r / (rows - 1);
          const ring = Math.hypot((u - 0.4) / ROWS_PER_COLUMN, v - 0.5);
          const onEmblem = ring < 0.17 || (ring > 0.25 && ring < 0.34);
          const onEdge = v < 0.1 || v > 0.9;
          const color = onEmblem ? o.emblem : onEdge ? o.edge : o.field;
          const lit = Math.max(-1, Math.min(1, slope * 1.1));
          ctx.fillStyle = ctx.strokeStyle = `color-mix(in oklab, ${lit > 0 ? "#fff" : "#001"} ${Math.round(Math.abs(lit) * (lit > 0 ? 34 : 52))}%, ${color})`;
          ctx.beginPath();
          ctx.moveTo(now[i], now[i + 1]);
          ctx.lineTo(now[j], now[j + 1]);
          ctx.lineTo(now[l], now[l + 1]);
          ctx.lineTo(now[k], now[k + 1]);
          ctx.closePath();
          ctx.fill();
          // The stroke closes hairline gaps between neighbouring cells.
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
    };

    const loop = () => {
      step();
      draw();
      frame = visible && (!still || grip.i > 0) ? requestAnimationFrame(loop) : 0;
    };
    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      cell = Math.min((w * 0.7) / cols, (h * 0.66) / rows);
      const left = (w - cols * cell) / 2;
      const top = (h - rows * cell) / 2.4;
      now = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        now[i * 3] = left + (i % cols) * cell;
        now[i * 3 + 1] = top + ((i / cols) | 0) * cell;
      }
      before = now.slice();
      // Let it hang and fold before anyone sees it.
      for (let i = 0; i < 120; i++) step();
      draw();
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    const at = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      grip.x = e.clientX - box.left;
      grip.y = e.clientY - box.top;
    };
    const down = (e: PointerEvent) => {
      at(e);
      let best = cell * 3;
      for (let i = 0; i < n; i++) {
        const d = Math.hypot(now[i * 3] - grip.x, now[i * 3 + 1] - grip.y);
        if (i % cols && d < best) [best, grip.i] = [d, i];
      }
      if (grip.i < 0) return;
      canvas.setPointerCapture(e.pointerId);
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const up = () => (grip.i = -1);
    resize.observe(canvas);
    seen.observe(canvas);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", at);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    return () => {
      visible = false;
      grip.i = -1;
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", at);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [threads]);

  return <canvas ref={ref} role="img" aria-label="A flag in the wind" className="block size-full min-h-80 cursor-grab touch-none active:cursor-grabbing" style={{ background: backdrop }} />;
}
