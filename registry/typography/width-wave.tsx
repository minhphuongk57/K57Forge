"use client";

import { useEffect, useRef } from "react";

export interface WidthWaveProps {
  text?: string;
  color?: string;
  accent?: string;
  fontSize?: number;
  /** Narrowest letter width on the font's width axis (50 to 150). */
  narrow?: number;
  /** Widest letter width on the font's width axis (50 to 150). */
  wide?: number;
  /** Letters affected on each side of the pointer. */
  reach?: number;
  /** Speed of the wave while nobody is pointing. */
  idle?: number;
}

/** A line of variable type that widens under the pointer and breathes when left alone. */
export function WidthWave({
  text = "Elastic",
  color = "#1d1b2e",
  accent = "#e23d6d",
  fontSize = 170,
  narrow = 50,
  wide = 150,
  reach = 2,
  idle = 1,
}: WidthWaveProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const letters = [...el.querySelectorAll<HTMLElement>("span")];
    const amount = letters.map(() => 0);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pointer: number | null = null;
    let frame = 0;
    let visible = false;

    const tick = (now: number) => {
      // Letter positions change as they widen, so work in letter indices and not in pixels.
      let at = ((now / 1000) * idle * 1.6) % (letters.length + reach * 4);
      at -= reach * 2;
      if (pointer !== null) {
        const over = letters.findIndex((l) => l.getBoundingClientRect().right > pointer!);
        const i = over < 0 ? letters.length - 1 : over;
        const box = letters[i].getBoundingClientRect();
        at = i + (pointer - box.left) / box.width - 0.5;
      }
      letters.forEach((letter, i) => {
        const near = still && pointer === null ? 0.4 : Math.exp(-(((i - at) / reach) ** 2));
        amount[i] += (near - amount[i]) * 0.12;
        const a = amount[i];
        letter.style.fontVariationSettings = `"wdth" ${(narrow + (wide - narrow) * a).toFixed(1)}, "wght" ${Math.round(320 + 580 * a)}`;
        letter.style.color = `color-mix(in oklab, ${accent} ${Math.round(a * 100)}%, ${color})`;
      });
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    const move = (e: PointerEvent) => (pointer = e.clientX);
    const leave = () => (pointer = null);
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
  }, [text, color, accent, narrow, wide, reach, idle]);

  return (
    <>
      {/* Anybody is an open-source variable font (SIL OFL 1.1). Self-host it if you prefer. */}
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,100..900&display=swap" />
      <p
        ref={ref}
        role="img"
        aria-label={text}
        className="m-0 flex max-w-full cursor-default leading-none whitespace-pre select-none"
        style={{ fontFamily: "Anybody, sans-serif", fontSize: `min(${fontSize}px, ${160 / Math.max(4, text.length)}vw)`, color }}
      >
        {[...text].map((letter, i) => (
          <span key={i} aria-hidden className="block">{letter}</span>
        ))}
      </p>
    </>
  );
}
