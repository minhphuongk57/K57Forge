"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

export interface Stratum {
  value: number;
  suffix?: string;
  label: string;
  note: string;
}

export interface StrataStatsProps {
  heading?: string;
  strata?: Stratum[];
  top?: string;
  bottom?: string;
  paper?: string;
  ink?: string;
  /** Pixels per layer, before each layer grows with its value. */
  thickness?: number;
  duration?: number;
}

const sampleStrata: Stratum[] = [
  { value: 128, label: "volunteers", note: "Most of them came back for a second season." },
  { value: 2140, label: "trees planted", note: "Alder and willow, chosen because they survive flooding." },
  { value: 61, suffix: "%", label: "less runoff", note: "Measured at the lower bridge after the October storms." },
  { value: 9, label: "kilometres restored", note: "From the mill down to the confluence." },
];

function Count({ to, suffix = "", duration, run }: { to: number; suffix?: string; duration: number; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!run || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, to, {
      duration: reduced ? 0 : duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = Math.round(v).toLocaleString("en-US") + suffix),
    });
    return () => controls.stop();
  }, [run, to, suffix, duration, reduced]);
  return (
    <>
      <span className="sr-only">{to.toLocaleString("en-US") + suffix}</span>
      <span ref={ref} aria-hidden>0{suffix}</span>
    </>
  );
}

/** Statistics as layers of ground. Each layer settles into place and its number counts up with it. */
export function StrataStats({
  heading = "One river, four years",
  strata = sampleStrata,
  top = "#c8d5a0",
  bottom = "#4b3426",
  paper = "#f3f1e7",
  ink = "#22201a",
  thickness = 112,
  duration = 1.4,
}: StrataStatsProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const reduced = useReducedMotion();
  const last = Math.max(1, strata.length - 1);

  return (
    <section ref={ref} className="flex min-h-full flex-col justify-end overflow-hidden pt-16" style={{ background: paper, color: ink }}>
      <h2 className="px-6 pb-10 text-5xl font-semibold tracking-tight md:px-14 md:text-6xl">{heading}</h2>
      <dl className="m-0">
        {strata.map((s, i) => {
          const share = Math.round((i / last) * 100);
          return (
            <motion.div
              key={s.label}
              initial={reduced ? false : { y: "120%" }}
              animate={seen ? { y: 0 } : undefined}
              transition={{ duration: duration * 0.7, delay: (strata.length - i) * 0.09, ease: [0.16, 1, 0.3, 1] }}
              className="relative -mt-px flex flex-wrap items-center gap-x-8 gap-y-1 px-6 py-4 md:px-14"
              style={{
                minHeight: thickness + i * 12,
                background: `color-mix(in oklab, ${bottom} ${share}%, ${top})`,
                color: share > 45 ? paper : ink,
                clipPath: `polygon(0 ${i % 2 ? 14 : 0}px, 22% ${i % 2 ? 4 : 10}px, 47% ${i % 2 ? 16 : 2}px, 71% ${i % 2 ? 6 : 12}px, 100% ${i % 2 ? 0 : 5}px, 100% 100%, 0 100%)`,
                marginTop: i ? -16 : 0,
              }}
            >
              <dt className="order-2 min-w-44 flex-1 text-xl font-medium">{s.label}</dt>
              <dd className="order-1 m-0 min-w-[4.2ch] text-6xl font-semibold tracking-tight tabular-nums">
                <Count to={s.value} suffix={s.suffix} duration={duration} run={seen} />
              </dd>
              <dd className="order-3 m-0 max-w-[36ch] leading-snug">{s.note}</dd>
            </motion.div>
          );
        })}
      </dl>
    </section>
  );
}
