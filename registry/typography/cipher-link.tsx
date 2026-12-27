"use client";

import { useEffect, useRef } from "react";

export interface CipherLinkProps {
  text?: string;
  alternate?: string;
  href?: string;
  ink?: string;
  noise?: string;
  fontSize?: number;
  glyphs?: string;
  /** Milliseconds from the first settled letter to the last. */
  duration?: number;
  /** Random glyphs each letter passes through before it settles. */
  churn?: number;
}

/** A line of text that decodes when it appears, and re-encodes into a second message on hover or focus. */
export function CipherLink({
  text = "read the field notes",
  alternate = "chapter one is free",
  href = "#",
  ink = "#0e2a1f",
  noise = "#e0532f",
  fontSize = 52,
  glyphs = "/\\|<>+=*#%01",
  duration = 620,
  churn = 5,
}: CipherLinkProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const shown = useRef("");
  const width = Math.max(text.length, alternate.length);

  function decode(target: string) {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    const from = shown.current.padEnd(width);
    const to = target.padEnd(width);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = shown.current = to;
      return;
    }
    const start = performance.now();
    const window = churn * 45;
    const step = (now: number) => {
      let settled = "";
      const parts = [...to].map((letter, i) => {
        const t = now - start - (i / width) * duration;
        const state = t < 0 ? from[i] : t > window ? letter : null;
        settled += state ?? letter;
        if (state !== null) return document.createTextNode(state);
        const glyph = document.createElement("span");
        glyph.style.color = noise;
        glyph.textContent = glyphs[Math.floor(now / 45 + i * 7) % glyphs.length] ?? letter;
        return glyph;
      });
      el.replaceChildren(...parts);
      shown.current = settled;
      if (now - start < duration + window) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }

  useEffect(() => {
    decode(text);
    return () => cancelAnimationFrame(frame.current);
    // Decode again only when what is being said changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, alternate, noise, glyphs, duration, churn]);

  return (
    <a
      href={href}
      aria-label={text}
      onPointerEnter={() => decode(alternate)}
      onPointerLeave={() => decode(text)}
      onFocus={() => decode(alternate)}
      onBlur={() => decode(text)}
      className="inline-block max-w-full border-b-[.08em] border-current pb-[.12em] font-mono leading-tight font-medium tracking-tight whitespace-pre no-underline focus-visible:outline-3 focus-visible:outline-offset-8"
      style={{ color: ink, fontSize: `min(${fontSize}px, ${145 / width}vw)`, outlineColor: noise }}
    >
      <span ref={ref} aria-hidden style={{ display: "inline-block", minWidth: `${width}ch`, minHeight: "1lh" }} />
    </a>
  );
}
