import type { CSSProperties } from "react";

export interface PeelCardProps {
  title?: string;
  body?: string;
  secret?: string;
  href?: string;
  linkText?: string;
  face?: string;
  under?: string;
  ink?: string;
  underInk?: string;
  width?: number;
  /** Size of the peeled corner on hover, in pixels. */
  peel?: number;
  duration?: number;
}

const css = `
@property --peel{syntax:"<length>";inherits:true;initial-value:0px}
.kf-peel{--peel:22px;position:relative;display:block;aspect-ratio:4/5;color:var(--ink);transition:--peel var(--d) cubic-bezier(.3,1.2,.4,1);filter:drop-shadow(0 14px 18px #0003)}
.kf-peel:hover,.kf-peel:focus-within{--peel:var(--open)}
.kf-peel>*{position:absolute;inset:0}
.kf-peel-under{background:var(--under);color:var(--under-ink);display:flex;align-items:flex-end;justify-content:flex-end;text-align:right}
.kf-peel-face{background:var(--face);clip-path:polygon(0 0,100% 0,100% calc(100% - var(--peel)),calc(100% - var(--peel)) 100%,0 100%);display:flex;flex-direction:column;justify-content:space-between;padding:1.6rem}
.kf-peel-flap{inset:auto 0 0 auto!important;width:var(--peel);height:var(--peel);background:linear-gradient(135deg,#0004,#fff0 22%),linear-gradient(135deg,var(--face) 30%,#fff 46%,var(--face) 50%);clip-path:polygon(0 0,100% 0,0 100%);filter:brightness(.94);pointer-events:none}
@media (prefers-reduced-motion:reduce){.kf-peel{transition-duration:1ms}}
`;

/** A card whose corner lifts like a sticker to show what is printed underneath. */
export function PeelCard({
  title = "Edition 04 is sold out",
  body = "Two hundred prints on recycled board, signed by the studio and posted flat.",
  secret = "Join the list for edition 05",
  href = "#",
  linkText = "Join the list",
  face = "#f3c6cf",
  under = "#17332b",
  ink = "#3d0f1b",
  underInk = "#d9f2c4",
  width = 300,
  peel = 190,
  duration = 520,
}: PeelCardProps) {
  return (
    <>
      <style href="kf-peel-card" precedence="default">
        {css}
      </style>
      <article
        className="kf-peel"
        style={
          {
            width,
            "--face": face,
            "--under": under,
            "--ink": ink,
            "--under-ink": underInk,
            "--open": `${peel}px`,
            "--d": `${duration}ms`,
          } as CSSProperties
        }
      >
        <div className="kf-peel-under">
          <a
            href={href}
            className="grid content-end justify-items-end p-4 text-[15px] leading-tight font-semibold focus-visible:underline focus-visible:outline-none"
            style={{ width: peel * 0.72, height: peel * 0.72 }}
          >
            <span className="sr-only">{linkText}: </span>
            {secret}
          </a>
        </div>
        <div className="kf-peel-face pointer-events-none">
          <h3 className="text-[2rem] leading-[1.02] font-semibold tracking-tight text-balance">{title}</h3>
          <p className="max-w-[20ch] text-[15px] leading-snug">{body}</p>
        </div>
        <div className="kf-peel-flap" aria-hidden />
      </article>
    </>
  );
}
