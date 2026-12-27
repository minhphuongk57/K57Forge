import type { CSSProperties } from "react";

export interface LeaderTooltipProps {
  term?: string;
  title?: string;
  note?: string;
  accent?: string;
  ink?: string;
  paper?: string;
  fontSize?: number;
  /** Length of the leader line in pixels. */
  lead?: number;
  duration?: number;
}

const css = `
.kf-leader{position:relative;display:inline-block;color:var(--ink);cursor:help;border-bottom:2px solid var(--accent);font-weight:600;line-height:1.15}
.kf-leader:focus-visible{outline:3px solid var(--accent);outline-offset:5px}
.kf-leader-dot{position:absolute;left:50%;top:-3px;width:9px;height:9px;translate:-50% -50%;border-radius:50%;background:var(--accent);scale:0;transition:scale calc(var(--d)*.4)}
.kf-leader svg{position:absolute;left:50%;bottom:100%;overflow:visible;pointer-events:none}
.kf-leader path{fill:none;stroke:var(--accent);stroke-width:2;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset var(--d) cubic-bezier(.6,0,.2,1)}
.kf-leader-note{position:absolute;left:calc(50% + var(--l)*1.05);bottom:calc(100% + var(--l)*.72);translate:0 50%;width:max-content;max-width:15rem;padding:.8rem 1rem;background:var(--paper);border-left:2px solid var(--accent);font-size:.94rem;font-weight:400;line-height:1.4;text-align:left;clip-path:inset(0 100% 0 0);visibility:hidden;transition:clip-path calc(var(--d)*.7) cubic-bezier(.2,.8,.2,1),visibility var(--d)}
.kf-leader-note strong{display:block;font-weight:650}
.kf-leader:is(:hover,:focus) .kf-leader-dot{scale:1}
.kf-leader:is(:hover,:focus) path{stroke-dashoffset:0}
.kf-leader:is(:hover,:focus) .kf-leader-note{clip-path:inset(0 0 0 0);visibility:visible;transition-delay:calc(var(--d)*.6),0s}
@media (prefers-reduced-motion:reduce){.kf-leader *{transition-duration:1ms!important;transition-delay:0s!important}}
`;

/** A tooltip drawn like a technical callout: dot, leader line, then the note. */
export function LeaderTooltip({
  term = "sprue",
  title = "The channel for the metal",
  note = "Molten metal enters the mould here. It is cut off and melted again.",
  accent = "#0f766e",
  ink = "#17201f",
  paper = "#d5ebe6",
  fontSize = 44,
  lead = 72,
  duration = 420,
}: LeaderTooltipProps) {
  return (
    <>
      <style href="kf-leader-tooltip" precedence="default">
        {css}
      </style>
      <span
        className="kf-leader"
        tabIndex={0}
        style={{ "--accent": accent, "--ink": ink, "--paper": paper, "--l": `${lead}px`, "--d": `${duration}ms`, fontSize } as CSSProperties}
      >
        {term}
        <span className="kf-leader-dot" aria-hidden />
        <svg width={lead} height={lead} viewBox={`0 0 ${lead} ${lead}`} aria-hidden>
          <path pathLength={1} d={`M0 ${lead} L${lead * 0.55} ${lead * 0.28} H${lead * 1.05}`} />
        </svg>
        <span role="tooltip" className="kf-leader-note">
          <strong>{title}</strong>
          {note}
        </span>
      </span>
    </>
  );
}
