"use client";

import { useEffect, useRef, useState } from "react";

export interface SplitFlapProps {
  /** Messages shown in turn, separated by a vertical bar. */
  messages?: string;
  columns?: number;
  flap?: string;
  ink?: string;
  frame?: string;
  size?: number;
  radius?: number;
  /** Milliseconds per flap. */
  flipTime?: number;
  /** Seconds each message stays up. */
  hold?: number;
}

const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-&";

const css = `
.kf-flap{position:relative;display:block;perspective:6em}
.kf-flap b{position:absolute;inset:0;height:50%;overflow:hidden;display:block;font-weight:inherit;background:var(--flap);backface-visibility:hidden}
.kf-flap b::before{content:attr(data-c);position:absolute;inset:0;height:200%;display:grid;place-items:center}
.kf-flap b:nth-child(even){top:50%}
.kf-flap b:nth-child(even)::before{top:-100%}
.kf-flap b:nth-child(odd){border-radius:var(--r) var(--r) 0 0;box-shadow:inset 0 -1px 0 #000a}
.kf-flap b:nth-child(even){border-radius:0 0 var(--r) var(--r);box-shadow:inset 0 1px 0 #fff2}
.kf-flap b:nth-child(3){transform-origin:bottom;animation:kf-flap-down var(--t) ease-in both}
.kf-flap b:nth-child(4){transform-origin:top;animation:kf-flap-up var(--t) ease-out both}
@keyframes kf-flap-down{50%,to{transform:rotateX(-90deg)}}
@keyframes kf-flap-up{0%,50%{transform:rotateX(90deg)}}
@media (prefers-reduced-motion:reduce){.kf-flap b{animation:none!important}.kf-flap b:nth-child(3){display:none}}
`;

function Cell({ target, delay, flipTime }: { target: string; delay: number; flipTime: number }) {
  const [shown, setShown] = useState({ from: " ", to: " " });
  const at = useRef(0);

  useEffect(() => {
    const goal = Math.max(0, DRUM.indexOf(target));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) at.current = (goal + DRUM.length - 1) % DRUM.length;
    let timer = setTimeout(function flip() {
      if (at.current === goal) return;
      const from = DRUM[at.current];
      at.current = (at.current + 1) % DRUM.length;
      setShown({ from, to: DRUM[at.current] });
      timer = setTimeout(flip, flipTime);
    }, delay);
    return () => clearTimeout(timer);
  }, [target, delay, flipTime]);

  return (
    <span className="kf-flap" key={shown.to}>
      <b data-c={shown.to} />
      <b data-c={shown.from} />
      <b data-c={shown.from} />
      <b data-c={shown.to} />
    </span>
  );
}

/** A station departure board. Every cell turns through the whole drum to reach its letter, like the real thing. */
export function SplitFlap({
  messages = "ON TIME|PLATFORM 4|MIND THE GAP|LAST CALL",
  columns = 12,
  flap = "#26282b",
  ink = "#f3e9c6",
  frame = "#111214",
  size = 58,
  radius = 5,
  flipTime = 55,
  hold = 3.4,
}: SplitFlapProps) {
  const list = messages.split("|").map((m) => m.trim().toUpperCase());
  const [index, setIndex] = useState(0);
  const count = list.length;

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % count), hold * 1000 + (DRUM.length * flipTime) / 2);
    return () => clearInterval(id);
  }, [count, hold, flipTime]);

  const message = list[index % count].slice(0, columns);

  return (
    <div className="max-w-full overflow-x-auto p-[.35em]" style={{ background: frame, borderRadius: radius * 2, fontSize: size * 0.72 }}>
      <style href="kf-split-flap" precedence="default">
        {css}
      </style>
      <p className="sr-only">{list.join(", ")}</p>
      <div
        aria-hidden
        className="grid w-max gap-[.08em] font-mono font-semibold"
        style={{ gridTemplateColumns: `repeat(${columns}, ${size * 0.72}px)`, gridAutoRows: size * 1.08, color: ink, ["--flap" as string]: flap, ["--r" as string]: `${radius}px`, ["--t" as string]: `${flipTime}ms` }}
      >
        {Array.from({ length: columns }, (_, i) => (
          <Cell key={i} target={message[i] ?? " "} delay={i * 45} flipTime={flipTime} />
        ))}
      </div>
    </div>
  );
}
