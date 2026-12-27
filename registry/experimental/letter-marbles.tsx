"use client";

import { useEffect, useRef, type CSSProperties } from "react";

export interface LetterMarblesProps {
  text?: string;
  tray?: string;
  first?: string;
  second?: string;
  third?: string;
  ink?: string;
  size?: number;
  gravity?: number;
  bounce?: number;
}

interface Marble {
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  r: number;
}

/** Every letter is a marble with real weight. Shove them around, or pick one up and throw it. */
export function LetterMarbles({
  text = "Please touch the exhibits",
  tray = "#efe9f7",
  first = "#6d4bd1",
  second = "#ff8f5c",
  third = "#17b39a",
  ink = "#ffffff",
  size = 88,
  gravity = 1,
  bounce = 0.45,
}: LetterMarblesProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ gravity, bounce });
  const letters = [...text.replace(/\s+/g, "")];

  useEffect(() => {
    live.current = { gravity, bounce };
  });

  useEffect(() => {
    const host = root.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = () => host.clientWidth;
    const h = () => host.clientHeight;
    const marbles: Marble[] = [...host.querySelectorAll<HTMLElement>("[data-marble]")].map((el, i) => {
      const r = el.offsetWidth / 2;
      const perRow = Math.max(1, Math.floor(w() / (r * 2.2)));
      return { el, r, x: ((i % perRow) + 0.5) * r * 2.2 + Math.sin(i * 9) * 4, y: -r - Math.floor(i / perRow) * r * 2.4, vx: Math.sin(i * 5) * 2, vy: 0, turn: Math.sin(i * 7) * 1.2 };
    });
    const hand = { x: -1e4, y: -1e4, vx: 0, vy: 0, held: null as Marble | null };
    let frame = 0;
    let visible = false;
    let calm = 0;

    const step = () => {
      const o = live.current;
      for (const m of marbles) {
        if (m === hand.held) {
          m.vx = (hand.x - m.x) * 0.35;
          m.vy = (hand.y - m.y) * 0.35;
        } else m.vy += 0.28 * o.gravity;
        m.x += m.vx;
        m.y += m.vy;
        m.vx *= 0.994;
        if (m.x < m.r || m.x > w() - m.r) {
          m.x = Math.max(m.r, Math.min(w() - m.r, m.x));
          m.vx *= -o.bounce;
        }
        if (m.y > h() - m.r) {
          m.y = h() - m.r;
          m.vy = Math.abs(m.vy) < 1 ? 0 : m.vy * -o.bounce;
          m.vx *= 0.97;
        }
        m.turn += m.vx / m.r;
      }
      for (let pass = 0; pass < 4; pass++)
        for (let i = 0; i < marbles.length; i++)
          for (let j = i + 1; j < marbles.length; j++) {
            const a = marbles[i];
            const b = marbles[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const gap = a.r + b.r;
            const d = Math.hypot(dx, dy) || 0.01;
            if (d >= gap) continue;
            const nx = dx / d;
            const ny = dy / d;
            const push = (gap - d) / 2;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;
            const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (closing > 0) continue;
            const impulse = (closing * (1 + o.bounce * 0.6)) / 2;
            a.vx += nx * impulse;
            a.vy += ny * impulse;
            b.vx -= nx * impulse;
            b.vy -= ny * impulse;
          }
      if (!hand.held)
        for (const m of marbles) {
          const d = Math.hypot(m.x - hand.x, m.y - hand.y);
          if (d < m.r * 1.15) {
            m.vx += hand.vx * 0.14;
            m.vy += hand.vy * 0.14;
          }
        }
      hand.vx *= 0.8;
      hand.vy *= 0.8;
    };

    const paint = () => {
      for (const m of marbles) {
        m.el.style.transform = `translate(${m.x - m.r}px, ${m.y - m.r}px)`;
        (m.el.lastElementChild as HTMLElement).style.transform = `rotate(${m.turn}rad)`;
      }
    };
    const loop = () => {
      step();
      paint();
      const energy = marbles.reduce((sum, m) => sum + Math.abs(m.vx) + Math.abs(m.vy), 0);
      calm = energy < marbles.length * 0.32 && !hand.held ? calm + 1 : 0;
      // Sleep once everything has come to rest.
      frame = visible && calm < 90 ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      calm = 0;
      if (!frame && visible) frame = requestAnimationFrame(loop);
    };
    if (still) {
      for (let i = 0; i < 700; i++) step();
      for (const m of marbles) m.turn = 0;
      paint();
    }
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!still) wake();
    });
    const resize = new ResizeObserver(wake);
    const move = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      if (hand.x > -1e3) Object.assign(hand, { vx: x - hand.x, vy: y - hand.y });
      Object.assign(hand, { x, y });
      wake();
    };
    const down = (e: PointerEvent) => {
      move(e);
      hand.held = marbles.find((m) => Math.hypot(m.x - hand.x, m.y - hand.y) < m.r) ?? null;
      if (hand.held) host.setPointerCapture(e.pointerId);
    };
    const up = () => (hand.held = null);
    const leave = () => Object.assign(hand, { x: -1e4, y: -1e4 });
    seen.observe(host);
    resize.observe(host);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", up);
    host.addEventListener("pointerleave", leave);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      seen.disconnect();
      resize.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      host.removeEventListener("pointerleave", leave);
    };
  }, [text, size]);

  return (
    <div ref={root} role="img" aria-label={text} className="relative size-full min-h-96 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing" style={{ background: tray, color: ink }}>
      {letters.map((letter, i) => (
        <span
          key={`${letter}-${i}`}
          data-marble
          aria-hidden
          className="absolute top-0 left-0 grid place-items-center rounded-full font-bold will-change-transform"
          style={
            {
              "--c": [first, second, third][i % 3],
              width: size * (0.82 + ((i * 7) % 5) * 0.09),
              height: size * (0.82 + ((i * 7) % 5) * 0.09),
              fontSize: size * 0.5,
              transform: "translateY(-400px)",
              background: "radial-gradient(circle at 33% 26%, #fffc 0 5%, #fff0 26%), radial-gradient(circle at 60% 78%, color-mix(in oklab, var(--c), #fff 45%), #0000 46%), radial-gradient(circle at 40% 35%, var(--c) 40%, color-mix(in oklab, var(--c), #000 50%))",
              boxShadow: "0 6px 12px -4px #0005",
            } as CSSProperties
          }
        >
          <span className="leading-none">{letter}</span>
        </span>
      ))}
    </div>
  );
}
