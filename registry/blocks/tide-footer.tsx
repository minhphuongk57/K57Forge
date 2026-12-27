"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";

export interface TideFooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface TideFooterProps {
  wordmark?: string;
  note?: string;
  columns?: TideFooterColumn[];
  water?: string;
  letters?: string;
  ink?: string;
  /** Height the letters rise to, as a share of their size. */
  swell?: number;
  /** Width of the swell in letters. */
  spread?: number;
  duration?: number;
}

const sampleColumns: TideFooterColumn[] = [
  { title: "Visit", links: [{ label: "Opening hours", href: "#hours" }, { label: "Getting here", href: "#travel" }, { label: "Tide times", href: "#tides" }] },
  { title: "Swim", links: [{ label: "Day tickets", href: "#tickets" }, { label: "Lessons", href: "#lessons" }, { label: "Sauna", href: "#sauna" }] },
  { title: "Contact", links: [{ label: "Write to us", href: "#contact" }, { label: "Instagram", href: "#instagram" }, { label: "Work here", href: "#jobs" }] },
];

/** A footer with a half-sunk wordmark. Letters surface around the pointer like a passing swell. */
export function TideFooter({
  wordmark = "Havnebad",
  note = "An open-water pool in the old ferry dock. Open every day the harbour is not frozen.",
  columns = sampleColumns,
  water = "#0b4f6c",
  letters = "#f6d9c4",
  ink = "#eaf6f7",
  swell = 0.42,
  spread = 1.6,
  duration = 600,
}: TideFooterProps) {
  const mark = useRef<HTMLParagraphElement>(null);

  function move(event: PointerEvent) {
    mark.current?.querySelectorAll("span").forEach((el) => {
      const box = el.getBoundingClientRect();
      const distance = (event.clientX - box.left - box.width / 2) / (box.width * spread);
      el.style.setProperty("--up", String(Math.exp(-distance * distance)));
    });
  }

  return (
    <footer
      onPointerMove={move}
      onPointerLeave={() => mark.current?.querySelectorAll("span").forEach((el) => el.style.setProperty("--up", "0"))}
      className="@container flex min-h-full flex-col justify-between gap-16 overflow-hidden pt-14"
      style={{ background: water, color: ink }}
    >
      <div className="grid gap-10 px-6 md:grid-cols-[1.4fr_2fr] md:px-14">
        <p className="max-w-[34ch] text-xl leading-snug">{note}</p>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="mb-3 font-semibold">{c.title}</h2>
              <ul className="m-0 grid list-none gap-2 p-0">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="underline-offset-4 opacity-85 hover:underline hover:opacity-100 focus-visible:underline focus-visible:opacity-100">{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <p
        ref={mark}
        role="img"
        aria-label={wordmark}
        className="flex justify-between overflow-hidden px-[2cqw] pt-[6cqw] leading-[.78] font-extrabold select-none"
        style={{ fontSize: `${Math.min(26, 150 / Math.max(4, wordmark.length))}cqw`, color: letters }}
      >
        {[...wordmark].map((letter, i) => (
          <span
            key={i}
            aria-hidden
            className="block transition-transform ease-out motion-reduce:transition-none"
            style={{ "--up": 0, transform: `translateY(calc(48% - var(--up) * ${swell * 100}%))`, transitionDuration: `${duration}ms` } as CSSProperties}
          >
            {letter === " " ? "\u00a0" : letter}
          </span>
        ))}
      </p>
    </footer>
  );
}
