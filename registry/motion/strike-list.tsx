import type { CSSProperties } from "react";

export interface StrikeListProps {
  heading?: string;
  items?: string[];
  paper?: string;
  ink?: string;
  pen?: string;
  rule?: string;
  fontSize?: number;
  width?: number;
  weight?: number;
  duration?: number;
}

const css = `
.kf-strike label{position:relative;display:grid;grid-template-columns:1.5em 1fr;align-items:center;gap:.7em;padding:.62em 0;cursor:pointer;border-bottom:1.5px solid var(--rule)}
.kf-strike svg{overflow:visible;fill:none;stroke:var(--pen);stroke-width:var(--w);stroke-linecap:round;stroke-linejoin:round}
.kf-strike .kf-box{width:1.5em;height:1.5em}
.kf-strike .kf-box path:first-child{stroke:var(--ink);stroke-width:1.8}
.kf-strike .kf-tick{stroke-dasharray:1;stroke-dashoffset:1;opacity:0}
.kf-strike .kf-text{position:relative;width:fit-content;transition:opacity .3s}
.kf-strike .kf-line{position:absolute;left:-2%;top:0;width:104%;height:100%;pointer-events:none;clip-path:inset(-50% 101% -50% -5%)}
.kf-strike .kf-line path{stroke-width:calc(var(--w)*1px);vector-effect:non-scaling-stroke}
.kf-strike input:checked~.kf-box .kf-tick{opacity:1;stroke-dashoffset:0;transition:stroke-dashoffset calc(var(--d)*.45) ease-out}
.kf-strike input:checked~.kf-text .kf-line{clip-path:inset(-50% -5% -50% -5%);transition:clip-path var(--d) cubic-bezier(.5,.1,.3,1) calc(var(--d)*.35)}
.kf-strike input:checked~.kf-text>span{opacity:.6;transition:opacity .3s var(--d)}
.kf-strike input:focus-visible~.kf-box{outline:2.5px solid var(--pen);outline-offset:3px;border-radius:3px}
@media (prefers-reduced-motion:reduce){.kf-strike *{transition-duration:1ms!important;transition-delay:0s!important}}
`;

/** Four hand-drawn strokes, so neighbouring lines never look stamped. */
const strokes = [
  "M0 11 C18 7 30 13 48 10 S82 8 100 11",
  "M0 9 C25 13 40 7 62 10 S90 13 100 8",
  "M0 12 C14 9 38 9 55 11 S78 7 100 10",
  "M0 8 C22 8 34 13 58 11 S86 11 100 12",
];

const sampleItems = ["Sharpen the chisels", "Order oak for the stair treads", "Call Marta about the kiln", "Oil the workbench"];

/** A checklist crossed off with a real pen stroke. Each line is drawn a little differently. */
export function StrikeList({
  heading = "Before Friday",
  items = sampleItems,
  paper = "#fffdf5",
  ink = "#23304a",
  pen = "#d43a3a",
  rule = "#b9cbe2",
  fontSize = 22,
  width = 440,
  weight = 3,
  duration = 380,
}: StrikeListProps) {
  return (
    <div
      className="kf-strike max-w-full px-8 pt-7 pb-10 shadow-[0_18px_40px_-22px_#0006]"
      style={{ width, fontSize, background: paper, color: ink, "--ink": ink, "--pen": pen, "--rule": rule, "--w": weight, "--d": `${duration}ms` } as CSSProperties}
    >
      <style href="kf-strike-list" precedence="default">
        {css}
      </style>
      <h3 className="mb-3 text-[1.35em] font-semibold tracking-tight">{heading}</h3>
      {items.map((item, i) => (
        <label key={item}>
          <input type="checkbox" className="sr-only" defaultChecked={i === 0} />
          <svg className="kf-box" viewBox="0 0 24 24" aria-hidden>
            <path d="M4 4.6 C10 3.6 15 4.4 20 4 C20.6 9 19.7 15 20.2 20 C14 20.6 9 19.7 3.8 20.2 C4.4 14 3.5 9 4 4.6Z" />
            <path className="kf-tick" pathLength={1} d="M7 12.5 C8.6 14 9.8 16 10.8 18 C13 11 17 5.5 23 1.5" />
          </svg>
          <span className="kf-text">
            <span>{item}</span>
            <svg className="kf-line" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden>
              <path d={strokes[i % strokes.length]} />
            </svg>
          </span>
        </label>
      ))}
    </div>
  );
}
