import type { CSSProperties, ReactNode } from "react";

export interface GrainMeshProps {
  children?: ReactNode;
  base?: string;
  first?: string;
  second?: string;
  third?: string;
  /** Size of the colour fields as a percentage of the surface. */
  spread?: number;
  grain?: number;
  /** Seconds for one full drift. */
  drift?: number;
}

const css = `
.kf-mesh{position:relative;isolation:isolate;overflow:hidden;background:var(--base)}
.kf-mesh>i{position:absolute;z-index:-2;width:calc(var(--spread)*1%);aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,var(--c),color-mix(in oklab,var(--c) 55%,transparent) 45%,transparent);animation:kf-mesh var(--t) ease-in-out infinite alternate}
.kf-mesh>i:nth-of-type(1){--c:var(--c1);left:-18%;top:-34%;--to:38% 24%}
.kf-mesh>i:nth-of-type(2){--c:var(--c2);right:-22%;top:-6%;--to:-34% 18%;animation-duration:calc(var(--t)*1.3)}
.kf-mesh>i:nth-of-type(3){--c:var(--c3);left:12%;bottom:-62%;--to:26% -30%;animation-duration:calc(var(--t)*.8)}
.kf-mesh::after{content:"";position:absolute;inset:0;z-index:-1;opacity:var(--grain);mix-blend-mode:overlay;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 1.6 0 0 0 -.3'/%3E%3C/filter%3E%3Crect width='240' height='240' fill='%23000'/%3E%3Crect width='240' height='240' filter='url(%23n)' style='filter:url(%23n) contrast(3)'/%3E%3C/svg%3E")}
@keyframes kf-mesh{to{translate:var(--to)}}
@media (prefers-reduced-motion:reduce){.kf-mesh>i{animation:none}}
`;

/** Three soft colour fields under coarse paper grain. CSS and one inline SVG, no canvas. */
export function GrainMesh({
  children,
  base = "#e8d9c4",
  first = "#e88b6a",
  second = "#7f9ec9",
  third = "#46655a",
  spread = 95,
  grain = 0.5,
  drift = 16,
}: GrainMeshProps) {
  return (
    <div
      className="kf-mesh size-full min-h-80"
      style={
        {
          "--base": base,
          "--c1": first,
          "--c2": second,
          "--c3": third,
          "--spread": spread,
          "--grain": grain,
          "--t": `${drift}s`,
        } as CSSProperties
      }
    >
      <style href="kf-grain-mesh" precedence="default">
        {css}
      </style>
      <i aria-hidden />
      <i aria-hidden />
      <i aria-hidden />
      {children}
    </div>
  );
}
