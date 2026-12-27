"use client";

import { useEffect, useRef, type ReactNode } from "react";

export interface EmberDriftProps {
  children?: ReactNode;
  dark?: string;
  glow?: string;
  spark?: string;
  count?: number;
  size?: number;
  /** Upward draught in pixels per second. */
  lift?: number;
  turbulence?: number;
}

interface Ember {
  x: number;
  y: number;
  px: number;
  py: number;
  size: number;
  life: number;
  age: number;
  seed: number;
}

/** Sparks rising off a fire. Each one cools as it climbs, and moving the pointer fans the flames. */
export function EmberDrift({
  children,
  dark = "#1a0f0d",
  glow = "#c93a12",
  spark = "#ffc46b",
  count = 150,
  size = 2.4,
  lift = 90,
  turbulence = 1,
}: EmberDriftProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ dark, glow, spark, size, lift, turbulence });

  useEffect(() => {
    live.current = { dark, glow, spark, size, lift, turbulence };
  });

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wind = { x: 0, y: 0, vx: 0, vy: 0 };
    let embers: Ember[] = [];
    let frame = 0;
    let last = 0;
    let visible = false;

    const spawn = (anywhere: boolean): Ember => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const x = w * (0.5 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.62);
      const life = 3 + Math.random() * 6;
      const age = anywhere ? Math.random() * life : 0;
      const y = h + 10 - (anywhere ? age * live.current.lift : 0);
      return { x, y, px: x, py: y, size: 0.4 + Math.random() ** 3 * 1.6, life, age, seed: Math.random() * 100 };
    };

    const paint = (now: number, dt: number) => {
      const o = live.current;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = o.dark;
      ctx.fillRect(0, 0, w, h);
      const flicker = 1 + Math.sin(now / 180) * 0.02 + Math.sin(now / 70) * 0.015;
      const bed = ctx.createRadialGradient(w / 2, h * 1.12, 0, w / 2, h * 1.12, Math.max(w * 0.6, h * 0.8) * flicker);
      bed.addColorStop(0, `${o.glow}cc`);
      bed.addColorStop(0.45, `${o.glow}38`);
      bed.addColorStop(1, `${o.glow}00`);
      ctx.fillStyle = bed;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      wind.vx *= 0.94;
      wind.vy *= 0.94;

      embers.forEach((e, i) => {
        e.age += dt;
        const t = now / 1000;
        const sway = Math.sin(e.y * 0.011 + t * 0.9 + e.seed) + Math.sin(e.y * 0.027 - t * 1.4 + e.seed * 2) * 0.6;
        const fan = Math.exp(-((e.x - wind.x) ** 2 + (e.y - wind.y) ** 2) / 26000);
        e.px = e.x;
        e.py = e.y;
        e.x += (sway * 34 * o.turbulence + wind.vx * fan * 9) * dt;
        e.y -= (o.lift * (0.6 + e.size * 0.45) - wind.vy * fan * 9) * dt;
        const heat = 1 - e.age / e.life;
        if (heat <= 0 || e.y < -20) return void (embers[i] = spawn(false));
        ctx.globalAlpha = Math.min(1, heat * 1.6) * (0.65 + 0.35 * Math.sin(t * 13 + e.seed));
        ctx.strokeStyle = heat > 0.5 ? o.spark : o.glow;
        ctx.lineWidth = e.size * o.size * (0.5 + heat * 0.7);
        ctx.beginPath();
        ctx.moveTo(e.px, e.py + 0.1);
        ctx.lineTo(e.x + (e.x - e.px) * 2, e.y + (e.y - e.py) * 2);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      paint(now, Math.min(0.05, (now - last) / 1000));
      last = now;
      frame = visible && !still ? requestAnimationFrame(loop) : 0;
    };
    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      embers = Array.from({ length: count }, () => spawn(true));
      paint(performance.now(), 0.016);
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      wind.x = e.clientX - box.left;
      wind.y = e.clientY - box.top;
      wind.vx += e.movementX * 0.6;
      wind.vy += e.movementY * 0.6;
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
  }, [count]);

  return (
    <div className="relative isolate size-full min-h-80 overflow-hidden" style={{ background: dark }}>
      <canvas ref={ref} aria-hidden className="absolute inset-0 -z-10 size-full" />
      {children}
    </div>
  );
}
