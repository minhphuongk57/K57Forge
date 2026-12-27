import type { CSSProperties } from "react";

export interface TumblerLoaderProps {
  label?: string;
  from?: string;
  to?: string;
  size?: number;
  radius?: number;
  /** Seconds for one full lap. */
  speed?: number;
}

const css = `
.kf-tumbler{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--s)*.06);width:var(--s);height:var(--s)}
.kf-tumbler i{border-radius:var(--r);background:color-mix(in oklab,var(--to) calc(var(--i)*14%),var(--from));animation:kf-tumbler var(--t) cubic-bezier(.7,0,.2,1) infinite;animation-delay:calc(var(--i)*var(--t)/-8)}
.kf-tumbler i:nth-child(5){background:none;animation:none}
@keyframes kf-tumbler{
0%,8%{scale:1;border-radius:var(--r);rotate:0deg}
30%{scale:.34;border-radius:50%;rotate:90deg}
52%{scale:.34;border-radius:50%;rotate:90deg}
76%,100%{scale:1;border-radius:var(--r);rotate:180deg}}
@media (prefers-reduced-motion:reduce){.kf-tumbler i{animation-name:kf-tumbler-fade}@keyframes kf-tumbler-fade{50%{opacity:.25}}}
`;

/** Clockwise position of each cell in the 3 × 3 ring. The centre stays empty. */
const ring = [0, 1, 2, 7, 0, 3, 6, 5, 4];

/** Eight tumblers turning in sequence around an empty centre, like a lock being picked. */
export function TumblerLoader({
  label = "Loading",
  from = "#e8b04a",
  to = "#3d3a8c",
  size = 150,
  radius = 9,
  speed = 1.6,
}: TumblerLoaderProps) {
  return (
    <>
      <style href="kf-tumbler-loader" precedence="default">
        {css}
      </style>
      <div
        role="status"
        aria-label={label}
        className="kf-tumbler"
        style={{ "--from": from, "--to": to, "--s": `${size}px`, "--r": `${radius}px`, "--t": `${speed}s` } as CSSProperties}
      >
        {ring.map((position, i) => (
          <i key={i} style={{ "--i": position } as CSSProperties} />
        ))}
      </div>
    </>
  );
}
