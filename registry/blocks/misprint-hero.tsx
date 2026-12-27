import type { CSSProperties } from "react";

export interface MisprintHeroProps {
  title?: string;
  body?: string;
  primary?: string;
  secondary?: string;
  primaryHref?: string;
  secondaryHref?: string;
  plateA?: string;
  plateB?: string;
  paper?: string;
  ink?: string;
  fontSize?: number;
  /** How far the two colour plates sit out of register. */
  offset?: number;
  duration?: number;
}

const css = `
.kf-misprint{container-type:inline-size;background:var(--paper);color:var(--ink);isolation:isolate}
.kf-misprint h1{position:relative;font-size:clamp(2.6rem,calc(var(--fs)*1cqw/12),calc(var(--fs)*1px));line-height:.92;letter-spacing:-.045em;font-weight:800;text-wrap:balance}
.kf-misprint h1 span{display:block;mix-blend-mode:multiply}
.kf-misprint h1 span+span{position:absolute;inset:0}
.kf-misprint h1 span:nth-child(1){color:var(--a);animation:kf-plate-a var(--d) cubic-bezier(.2,.9,.2,1) both}
.kf-misprint h1 span:nth-child(2){color:var(--b);animation:kf-plate-b var(--d) cubic-bezier(.2,.9,.2,1) both}
.kf-misprint h1 span{transition:translate .5s cubic-bezier(.2,.9,.2,1),rotate .5s;translate:var(--tx) var(--ty);rotate:var(--r)}
.kf-misprint h1 span:nth-child(1){--tx:calc(var(--o)*-1);--ty:calc(var(--o)*-.5);--r:-.35deg}
.kf-misprint h1 span:nth-child(2){--tx:var(--o);--ty:calc(var(--o)*.6);--r:.3deg}
.kf-misprint:has(a:is(:hover,:focus-visible)) h1 span{--tx:0px;--ty:0px;--r:0deg}
@keyframes kf-plate-a{from{translate:-30% -8%;opacity:0}}
@keyframes kf-plate-b{from{translate:30% 8%;opacity:0}}
.kf-misprint-grid{display:grid;gap:clamp(2rem,6cqw,5rem);padding:clamp(1.5rem,6cqw,5rem);align-content:space-between;min-height:100%}
.kf-misprint-foot{display:grid;gap:2rem;align-items:end}
@container (min-width:46rem){.kf-misprint-foot{grid-template-columns:1fr auto}}
.kf-misprint a{display:inline-block;padding:.95rem 1.4rem;font-weight:650;text-decoration:none}
.kf-misprint a:first-child{background:var(--ink);color:var(--paper)}
.kf-misprint a+a{text-decoration:underline;text-underline-offset:.3em;text-decoration-thickness:2px}
.kf-misprint a:focus-visible{outline:3px solid var(--b);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.kf-misprint h1 span{animation:none;transition:none}}
`;

/** A hero set in two colour plates that are out of register. Reach for a button and they snap into place. */
export function MisprintHero({
  title = "Posters for bands nobody has heard of yet",
  body = "We print two-colour runs of fifty on a 1974 Risograph. Send us the date and the venue, and pick them up on Thursday.",
  primary = "Book a print run",
  secondary = "See this month’s posters",
  primaryHref = "#book",
  secondaryHref = "#posters",
  plateA = "#ff5470",
  plateB = "#1f8fd6",
  paper = "#f2f0ea",
  ink = "#20264d",
  fontSize = 132,
  offset = 5,
  duration = 900,
}: MisprintHeroProps) {
  return (
    <section
      className="kf-misprint min-h-[100svh] *:min-h-[inherit]"
      style={
        {
          "--a": plateA,
          "--b": plateB,
          "--paper": paper,
          "--ink": ink,
          "--fs": fontSize,
          "--o": `${offset}px`,
          "--d": `${duration}ms`,
        } as CSSProperties
      }
    >
      <style href="kf-misprint-hero" precedence="default">
        {css}
      </style>
      <div className="kf-misprint-grid">
        <h1 aria-label={title}>
          <span aria-hidden>{title}</span>
          <span aria-hidden>{title}</span>
        </h1>
        <div className="kf-misprint-foot">
          <p className="max-w-[46ch] text-lg leading-relaxed">{body}</p>
          <div className="flex flex-wrap items-center gap-2">
            <a href={primaryHref}>{primary}</a>
            <a href={secondaryHref}>{secondary}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
