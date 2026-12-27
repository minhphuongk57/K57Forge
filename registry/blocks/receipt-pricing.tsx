"use client";

import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface ReceiptLine {
  id: string;
  label: string;
  detail: string;
  price: number;
}

export interface ReceiptPricingProps {
  heading?: string;
  body?: string;
  basePrice?: number;
  baseLabel?: string;
  lines?: ReceiptLine[];
  currency?: string;
  /** Percent taken off when paying yearly. */
  yearlyDiscount?: number;
  action?: string;
  paper?: string;
  table?: string;
  ink?: string;
  accent?: string;
  onCheckout?: (order: { lines: string[]; yearly: boolean; total: number }) => void;
}

const sampleLines: ReceiptLine[] = [
  { id: "seats", label: "5 extra seats", detail: "Editors and viewers, swap any time", price: 15 },
  { id: "history", label: "Unlimited history", detail: "Restore any version of any file", price: 8 },
  { id: "domain", label: "Custom domain", detail: "Certificates renew on their own", price: 6 },
  { id: "support", label: "Same-day support", detail: "Weekdays, answered by an engineer", price: 24 },
];

/** Pricing as a till receipt. Each option you switch on is printed onto the slip and the total adds up. */
export function ReceiptPricing({
  heading = "Pay for what you switch on",
  body = "Start with the base plan. Add a line when you need it, and remove it when you don’t.",
  basePrice = 12,
  baseLabel = "Base plan",
  lines = sampleLines,
  currency = "$",
  yearlyDiscount = 20,
  action = "Start 14-day trial",
  paper = "#fbfbf7",
  table = "#28574b",
  ink = "#1c1f1d",
  accent = "#f2c84b",
  onCheckout,
}: ReceiptPricingProps) {
  const [chosen, setChosen] = useState<string[]>(["history"]);
  const [yearly, setYearly] = useState(false);
  const reduced = useReducedMotion();

  const printed = lines.filter((l) => chosen.includes(l.id));
  const subtotal = basePrice + printed.reduce((sum, l) => sum + l.price, 0);
  const saving = yearly ? (subtotal * yearlyDiscount) / 100 : 0;
  const total = subtotal - saving;
  const money = (n: number) => `${currency}${n.toFixed(2)}`;

  const rows = [
    { id: "base", label: baseLabel, price: basePrice },
    ...printed,
    ...(yearly ? [{ id: "yearly", label: `Yearly, ${yearlyDiscount}% off`, price: -saving }] : []),
  ];

  return (
    <section className="grid min-h-full content-center px-6 py-14 text-white" style={{ background: table, "--accent": accent } as CSSProperties}>
      <div className="mx-auto grid w-full max-w-5xl gap-12 md:grid-cols-[1.15fr_1fr] md:gap-20">
        <div>
          <h2 className="text-5xl leading-none font-semibold tracking-tight text-balance">{heading}</h2>
          <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-white/85">{body}</p>
          <fieldset className="mt-9">
            <legend className="sr-only">Options</legend>
            {lines.map((line) => (
              <label key={line.id} className="flex cursor-pointer items-center gap-4 border-t border-white/25 py-4 last-of-type:border-b">
                <input
                  type="checkbox"
                  checked={chosen.includes(line.id)}
                  onChange={(e) => setChosen(e.target.checked ? [...chosen, line.id] : chosen.filter((id) => id !== line.id))}
                  className="size-5 accent-(--accent) focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--accent)"
                />
                <span className="flex-1">
                  <span className="block font-semibold">{line.label}</span>
                  <span className="block text-sm text-white/80">{line.detail}</span>
                </span>
                <span className="tabular-nums">{money(line.price)}</span>
              </label>
            ))}
          </fieldset>
          <label className="mt-6 inline-flex cursor-pointer items-center gap-3 font-medium">
            <input
              type="checkbox"
              checked={yearly}
              onChange={(e) => setYearly(e.target.checked)}
              className="size-5 accent-(--accent) focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--accent)"
            />
            Pay yearly and save {yearlyDiscount}%
          </label>
        </div>

        <div className="self-start">
          <div aria-hidden className="mx-auto h-3 w-[calc(100%+1.5rem)] -translate-x-3 rounded-full bg-black/55 shadow-[inset_0_2px_4px_#000]" />
          <motion.div layout={!reduced} className="relative -mt-1.5 overflow-hidden font-mono text-sm shadow-[0_30px_50px_-20px_#000a]" style={{ background: paper, color: ink }}>
            <motion.div layout={reduced ? false : "position"} className="px-7 pt-9 pb-12">
              <ul className="m-0 grid list-none gap-2.5 p-0">
                <AnimatePresence initial={false} mode="popLayout">
                  {rows.map((row) => (
                    <motion.li
                      key={row.id}
                      layout={reduced ? false : "position"}
                      initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
                      animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.35 }}
                      className="flex items-baseline gap-2"
                    >
                      <span>{row.label}</span>
                      <span aria-hidden className="flex-1 border-b-2 border-dotted border-current opacity-30" />
                      <span className="tabular-nums">{row.price < 0 ? `-${money(-row.price)}` : money(row.price)}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              <div className="mt-6 flex items-end justify-between border-t-2 border-dashed border-current/40 pt-5" aria-live="polite">
                <span>Per month</span>
                <span className="text-4xl font-semibold tracking-tight tabular-nums">{money(total)}</span>
              </div>
              <button
                type="button"
                onClick={() => onCheckout?.({ lines: chosen, yearly, total })}
                className="mt-7 w-full cursor-pointer py-4 font-sans text-base font-semibold hover:brightness-95 focus-visible:outline-3 focus-visible:outline-offset-3"
                style={{ background: accent, color: ink, outlineColor: ink }}
              >
                {action}
              </button>
              <div aria-hidden className="mt-7 h-10" style={{ background: `repeating-linear-gradient(90deg, ${ink} 0 2px, transparent 2px 5px, ${ink} 5px 6px, transparent 6px 11px, ${ink} 11px 15px, transparent 15px 17px)` }} />
            </motion.div>
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-2.5"
              style={{ background: `conic-gradient(from -45deg at 50% 100%, ${table} 90deg, transparent 0) 0 0 / 14px 10px` }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
