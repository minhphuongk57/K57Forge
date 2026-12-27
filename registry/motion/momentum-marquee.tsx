"use client";

import { useRef } from "react";
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, wrap } from "motion/react";

export interface MomentumMarqueeProps {
  text?: string;
  separator?: string;
  band?: string;
  ink?: string;
  fontSize?: number;
  /** Resting speed, in percent of one phrase per second. */
  speed?: number;
  /** How strongly scrolling pushes the text along. */
  boost?: number;
  /** Lean at full scroll speed, in degrees. */
  lean?: number;
}

const COPIES = 6;

/** A marquee with mass. Scroll and it speeds up, leans into the direction of travel, then coasts back. */
export function MomentumMarquee({
  text = "Freight leaves at dawn",
  separator = "→",
  band = "#f7b32b",
  ink = "#1f1300",
  fontSize = 104,
  speed = 9,
  boost = 5,
  lean = 16,
}: MomentumMarqueeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 260, damping: 50 });
  const push = useTransform(velocity, [-2000, 0, 2000], [-boost, 0, boost], { clamp: false });
  const skewX = useTransform(velocity, [-2500, 2500], [lean, -lean]);
  const offset = useMotionValue(0);
  const direction = useRef(1);
  const x = useTransform(offset, (v) => `${wrap(-100 / COPIES, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (!visible || reduced) return;
    const p = push.get();
    if (Math.abs(p) > 0.1) direction.current = Math.sign(p);
    offset.set(offset.get() - (direction.current * (speed + Math.abs(p) * speed) * (delta / 1000)) / COPIES);
  });

  return (
    <div ref={ref} className="w-full overflow-hidden py-[0.18em]" style={{ background: band, color: ink, fontSize }}>
      <p className="sr-only">{text}</p>
      <motion.div aria-hidden style={{ x, skewX }} className="flex w-max leading-[1.1] font-extrabold tracking-[-.04em] whitespace-nowrap will-change-transform">
        {Array.from({ length: COPIES }, (_, i) => (
          <span key={i} className="flex">
            <span className="pr-[.28em]">{text}</span>
            <span className="pr-[.28em]">{separator}</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
