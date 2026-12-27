"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useInView } from "motion/react";

export interface LouvreRevealProps {
  children?: ReactNode;
  slats?: number;
  angle?: number;
  cover?: string;
  accent?: string;
  width?: number;
  radius?: number;
  duration?: number;
  /** Extra travel of the content behind the slats, in pixels. */
  drift?: number;
}

const css = `
@property --kf-open{syntax:"<percentage>";inherits:true;initial-value:0%}
.kf-louvre{--kf-open:0%;position:relative;overflow:hidden;transition:--kf-open var(--d) cubic-bezier(.7,0,.15,1)}
.kf-louvre[data-seen=true]{--kf-open:100%}
.kf-louvre-in{height:100%;translate:0 calc((100% - var(--kf-open))*var(--k));scale:calc(1.12 - var(--kf-open)/100%*.12);transition:scale var(--d),translate var(--d)}
.kf-louvre::after{content:"";position:absolute;inset:-1px;background:var(--cover);-webkit-mask:repeating-linear-gradient(var(--angle),#0000 0 calc(var(--pitch)*var(--n)),#000 0 var(--pitch));mask:repeating-linear-gradient(var(--angle),#0000 0 calc(var(--pitch)*var(--n)),#000 0 var(--pitch));--n:calc(var(--kf-open)/100%)}
@media (prefers-reduced-motion:reduce){.kf-louvre{transition-duration:1ms}}
`;

function SampleArt({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 480 600" preserveAspectRatio="xMidYMid slice" className="block size-full" role="img" aria-label="A sun over three dunes">
      <rect width="480" height="600" fill="#f0d9b5" />
      <circle cx="318" cy="196" r="92" fill={accent} />
      <path d="M0 350c120-70 210-40 300 10s140 40 180 20v220H0z" fill="#cf8a56" />
      <path d="M0 440c90-20 170 30 260 20s150-70 220-60v200H0z" fill="#8a4a3b" />
      <path d="M0 540c140-60 260 10 480-40v100H0z" fill="#38262f" />
    </svg>
  );
}

/** Reveals anything through opening louvres the first time it scrolls into view. */
export function LouvreReveal({
  children,
  slats = 9,
  angle = 90,
  cover = "#22333b",
  accent = "#dd4b39",
  width = 380,
  radius = 4,
  duration = 1100,
  drift = 40,
}: LouvreRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  return (
    <>
      <style href="kf-louvre-reveal" precedence="default">
        {css}
      </style>
      <div
        ref={ref}
        data-seen={seen}
        className="kf-louvre aspect-4/5 max-w-full"
        style={
          {
            width,
            borderRadius: radius,
            "--cover": cover,
            "--angle": `${angle}deg`,
            "--pitch": `${100 / slats}%`,
            "--d": `${duration}ms`,
            "--k": drift / 600,
          } as CSSProperties
        }
      >
        <div className="kf-louvre-in">{children ?? <SampleArt accent={accent} />}</div>
      </div>
    </>
  );
}
