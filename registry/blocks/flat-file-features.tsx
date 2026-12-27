import type { CSSProperties } from "react";

export interface FlatFileDrawer {
  label: string;
  title: string;
  body: string;
}

export interface FlatFileFeaturesProps {
  heading?: string;
  drawers?: FlatFileDrawer[];
  cabinet?: string;
  lining?: string;
  handle?: string;
  ink?: string;
  /** Height of an open drawer in pixels. */
  depth?: number;
  duration?: number;
}

const sampleDrawers: FlatFileDrawer[] = [
  { label: "Survey", title: "Walk the site with your phone", body: "Record a lap around the plot and get a scaled plan back in about four minutes, with levels marked every half metre." },
  { label: "Draw", title: "Sketch over the real ground", body: "Your plan sits on the survey, so a wall that would hit the oak’s roots is flagged while you are still drawing it." },
  { label: "Plant", title: "See the garden in its tenth year", body: "Every plant grows on a timeline. Drag it forward to check what will shade the kitchen window." },
  { label: "Build", title: "Hand over a set the crew can use", body: "Quantities, setting-out points and a planting order print on two sheets that survive a wet pocket." },
];

const css = `
.kf-flat details{border-top:2px solid #0005;box-shadow:inset 0 1px 0 #fff2}
.kf-flat summary{display:grid;grid-template-columns:1fr auto;align-items:center;gap:1rem;padding:1.35rem clamp(1.2rem,4vw,3rem);cursor:pointer;list-style:none;font-size:clamp(1.6rem,3.4vw,2.6rem);font-weight:600;letter-spacing:-.025em}
.kf-flat summary::-webkit-details-marker{display:none}
.kf-flat summary:focus-visible{outline:3px solid var(--handle);outline-offset:-6px}
.kf-flat summary i{width:clamp(4rem,12vw,8rem);height:14px;border-radius:0 0 9px 9px;background:linear-gradient(#fff6,#0003),var(--handle);box-shadow:0 5px 7px #0006;transition:translate .25s}
.kf-flat summary:hover i{translate:0 4px}
.kf-flat details::details-content{height:0;overflow:clip;transition:height var(--d) cubic-bezier(.2,1,.3,1),content-visibility var(--d) allow-discrete}
.kf-flat details[open]::details-content{height:var(--depth)}
.kf-flat-in{display:grid;align-content:end;gap:.6rem;height:var(--depth);padding:1.6rem clamp(1.2rem,4vw,3rem);background:var(--lining);color:var(--ink);box-shadow:inset 0 22px 22px -16px #0009,inset 14px 0 14px -14px #0006,inset -14px 0 14px -14px #0006}
@media (prefers-reduced-motion:reduce){.kf-flat *,.kf-flat ::details-content{transition-duration:1ms!important}}
`;

/** Features filed in a plan chest. One drawer opens at a time, using nothing but details elements. */
export function FlatFileFeatures({
  heading = "From bare plot to planted garden",
  drawers = sampleDrawers,
  cabinet = "#31506b",
  lining = "#e9e4d4",
  handle = "#d8a657",
  ink = "#1c2a36",
  depth = 230,
  duration = 520,
}: FlatFileFeaturesProps) {
  return (
    <section
      className="kf-flat flex min-h-full flex-col justify-center text-white"
      style={{ background: cabinet, "--lining": lining, "--handle": handle, "--ink": ink, "--depth": `${depth}px`, "--d": `${duration}ms` } as CSSProperties}
    >
      <style href="kf-flat-file" precedence="default">
        {css}
      </style>
      <h2 className="px-[clamp(1.2rem,4vw,3rem)] py-8 text-lg font-medium">{heading}</h2>
      <div className="border-b-2 border-black/30">
        {drawers.map((d, i) => (
          <details key={d.label} name="kf-flat-file" open={i === 1}>
            <summary>
              {d.label}
              <i aria-hidden />
            </summary>
            <div className="kf-flat-in">
              <h3 className="max-w-[24ch] text-3xl leading-tight font-semibold tracking-tight text-balance">{d.title}</h3>
              <p className="max-w-[62ch] leading-relaxed">{d.body}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
