"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

export interface HingedHeadlineProps {
  text?: string;
  color?: string;
  accent?: string;
  /** Words to pick out in the accent colour, separated by commas. */
  highlight?: string;
  fontSize?: number;
  lineHeight?: number;
  tracking?: number;
  stagger?: number;
  /** Lower values swing for longer. */
  damping?: number;
}

/** A heading whose words drop and swing from their top edge, like signs hung on hooks. */
export function HingedHeadline({
  text = "Good signs hang straight in any weather",
  color = "#142a4a",
  accent = "#d9480f",
  highlight = "straight",
  fontSize = 96,
  lineHeight = 1.02,
  tracking = -0.035,
  stagger = 0.07,
  damping = 7,
}: HingedHeadlineProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const picked = highlight.toLowerCase().split(",").map((w) => w.trim());

  return (
    <div className="@container w-full max-w-5xl">
      <h2
        ref={ref}
        aria-label={text}
        className="m-0 flex flex-wrap gap-x-[.24em] font-bold perspective-[1000px]"
        style={{ color, lineHeight, letterSpacing: `${tracking}em`, fontSize: `clamp(2.2rem, ${fontSize / 9.6}cqw, ${fontSize}px)` }}
      >
        {text.split(" ").map((word, i) => (
          <motion.span
            key={`${word}-${i}`}
            aria-hidden
            initial={reduced ? false : { rotateX: -100, opacity: 0 }}
            animate={seen ? { rotateX: 0, opacity: 1 } : undefined}
            transition={{ type: "spring", stiffness: 130, damping, delay: i * stagger, opacity: { duration: 0.15, delay: i * stagger } }}
            className="inline-block origin-top"
            style={{ color: picked.includes(word.toLowerCase().replace(/\W/g, "")) ? accent : undefined }}
          >
            {word}
          </motion.span>
        ))}
      </h2>
    </div>
  );
}
