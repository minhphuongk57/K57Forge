"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface MarkedQuote {
  /** Wrap the part to highlight in asterisks. */
  quote: string;
  name: string;
  role: string;
}

export interface MarkedTestimonialsProps {
  heading?: string;
  quotes?: MarkedQuote[];
  marker?: string;
  paper?: string;
  ink?: string;
  fontSize?: number;
  /** Seconds the highlighter takes to cross the words. */
  speed?: number;
}

const sampleQuotes: MarkedQuote[] = [
  { quote: "We stopped arguing about the calendar. *Everyone can see who is on call*, and nobody has to ask in the group chat at midnight.", name: "Ilse Brandt", role: "Ward manager, St. Anna" },
  { quote: "I set it up between two patients. *Eleven minutes, including the coffee.* The old system took a consultant and a week.", name: "Tomás Rey", role: "Runs a two-chair dental practice" },
  { quote: "Swaps used to need three signatures. Now *the rules check themselves* and I only look at the odd ones.", name: "Priya Nair", role: "Rota coordinator, Northgate" },
];

/** Testimonials with the telling part run over by a highlighter pen. */
export function MarkedTestimonials({
  heading = "What rota managers underline",
  quotes = sampleQuotes,
  marker = "#d9f24f",
  paper = "#ffffff",
  ink = "#1b1b24",
  fontSize = 48,
  speed = 0.7,
}: MarkedTestimonialsProps) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const current = quotes[active];

  return (
    <section className="@container grid min-h-full content-between gap-12 px-6 py-14 md:px-14" style={{ background: paper, color: ink }}>
      <h2 className="text-lg font-medium">{heading}</h2>
      <figure className="m-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.blockquote
            key={active}
            aria-live="polite"
            initial={{ opacity: 0, y: reduced ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -12 }}
            transition={{ duration: 0.25 }}
            className="m-0 max-w-[26ch] leading-[1.18] font-medium tracking-tight"
            style={{ fontSize: `clamp(1.6rem, ${fontSize / 11}cqw, ${fontSize}px)` }}
          >
            {current.quote.split("*").map((part, i) =>
              i % 2 ? (
                <motion.mark
                  key={i}
                  initial={{ backgroundSize: reduced ? "100% 100%" : "0% 100%" }}
                  animate={{ backgroundSize: "100% 100%" }}
                  transition={{ duration: speed, delay: 0.25, ease: [0.5, 0, 0.2, 1] }}
                  className="rounded-[.15em] box-decoration-clone px-[.12em] text-inherit"
                  style={{ background: `linear-gradient(100deg, ${marker}cc, ${marker} 4%, ${marker} 96%, ${marker}99) no-repeat` }}
                >
                  {part}
                </motion.mark>
              ) : (
                part
              ),
            )}
          </motion.blockquote>
        </AnimatePresence>
      </figure>
      <div className="grid gap-x-8 @2xl:grid-cols-3">
        {quotes.map((q, i) => (
          <button
            key={q.name}
            type="button"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
            className="relative cursor-pointer border-t-2 border-current/20 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {active === i && <motion.span layoutId="kf-marked-rule" aria-hidden className="absolute inset-x-0 -top-0.5 h-0.5" style={{ background: ink }} />}
            <span className="block font-semibold">{q.name}</span>
            <span className="block text-[15px] opacity-75">{q.role}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
