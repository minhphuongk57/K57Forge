import type { CSSProperties } from "react";

export interface LatchSwitchProps {
  label?: string;
  onText?: string;
  offText?: string;
  accent?: string;
  body?: string;
  bolt?: string;
  /** Height of the switch in pixels. Everything else scales from it. */
  size?: number;
  radius?: number;
  duration?: number;
  defaultChecked?: boolean;
  name?: string;
}

const css = `
.kf-latch{display:inline-flex;align-items:center;gap:.9em;cursor:pointer;font-weight:600}
.kf-latch-box{position:relative;display:block;width:calc(var(--s)*2.1);height:var(--s);border-radius:var(--r);background:var(--body);box-shadow:inset 0 2px 5px #0007,0 1px 0 #fff3;transition:background var(--d)}
.kf-latch-box::before{content:"";position:absolute;right:0;top:22%;bottom:22%;width:calc(var(--s)*.34);border-radius:calc(var(--r)*.4) 0 0 calc(var(--r)*.4);background:#0006;box-shadow:inset 2px 2px 3px #0008}
.kf-latch-bolt{position:absolute;left:calc(var(--s)*.14);top:calc(var(--s)*.14);width:calc(var(--s)*1.2);height:calc(var(--s)*.72);border-radius:calc(var(--r)*.7);background:linear-gradient(#fff5,#fff0 40%,#0003),var(--bolt);box-shadow:0 2px 5px #0008,inset 0 1px 0 #fff8;transition:translate var(--d) cubic-bezier(.5,-.4,.3,1.5)}
.kf-latch-bolt::after{content:"";position:absolute;left:50%;top:50%;width:calc(var(--s)*.12);height:52%;translate:-50% -50%;border-radius:9px;background:var(--body);box-shadow:1px 1px 0 #fff6;transition:rotate var(--d) cubic-bezier(.5,-.4,.3,1.6),background var(--d)}
.kf-latch input:checked+.kf-latch-box .kf-latch-bolt{translate:calc(var(--s)*.68) 0}
.kf-latch input:checked+.kf-latch-box .kf-latch-bolt::after{rotate:90deg;background:var(--accent)}
.kf-latch input:focus-visible+.kf-latch-box{outline:3px solid var(--accent);outline-offset:4px}
.kf-latch-state{display:grid;overflow:hidden;line-height:1.3}
.kf-latch-state>*{grid-area:1/1;transition:translate var(--d),opacity var(--d)}
.kf-latch-state>:last-child{translate:0 100%;opacity:0}
.kf-latch input:checked~.kf-latch-state>:first-child{translate:0 -100%;opacity:0}
.kf-latch input:checked~.kf-latch-state>:last-child{translate:0 0;opacity:1}
@media (prefers-reduced-motion:reduce){.kf-latch *,.kf-latch *::after{transition-duration:1ms!important}}
`;

/** A switch built like a door latch: the bolt throws into its keeper and the key turns with it. */
export function LatchSwitch({
  label = "Studio door",
  onText = "Locked",
  offText = "Open",
  accent = "#e0662f",
  body = "#23292d",
  bolt = "#c9cfd1",
  size = 84,
  radius = 20,
  duration = 380,
  defaultChecked = false,
  name,
}: LatchSwitchProps) {
  return (
    <>
      <style href="kf-latch-switch" precedence="default">
        {css}
      </style>
      <label
        className="kf-latch"
        style={
          {
            "--accent": accent,
            "--body": body,
            "--bolt": bolt,
            "--s": `${size}px`,
            "--r": `${radius}px`,
            "--d": `${duration}ms`,
            fontSize: size * 0.34,
          } as CSSProperties
        }
      >
        <input type="checkbox" role="switch" name={name} defaultChecked={defaultChecked} aria-label={label} className="sr-only" />
        <span className="kf-latch-box" aria-hidden>
          <span className="kf-latch-bolt" />
        </span>
        <span className="kf-latch-state" aria-hidden>
          <span>{offText}</span>
          <span>{onText}</span>
        </span>
      </label>
    </>
  );
}
