"use client";

import { useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export interface ExplodedLayer {
  label: string;
  content: ReactNode;
}

export interface ExplodedViewProps {
  layers?: ExplodedLayer[];
  backdrop?: string;
  ink?: string;
  accent?: string;
  /** Share of the full separation shown at first, from 0 to 1. */
  separation?: number;
  /** Distance between layers when fully apart, in pixels. */
  gap?: number;
  size?: number;
  radius?: number;
  duration?: number;
}

function sampleLayers(accent: string): ExplodedLayer[] {
  return [
    {
      label: "Mainboard",
      content: (
        <svg viewBox="0 0 100 130" className="size-full" aria-hidden>
          <rect width="100" height="130" fill="#1f4d3f" />
          <g fill="none" stroke="#7fc2a4" strokeWidth="1.2">
            <path d="M12 20h30v26h40M12 34h18v52h22M88 22v40H64M18 118V98h34V84M88 78v34H62M42 12v12M52 12v18M62 12v14" />
          </g>
          <rect x="44" y="58" width="24" height="24" fill="#12211c" />
          <rect x="14" y="92" width="16" height="10" fill="#d8b25a" />
          <rect x="70" y="100" width="18" height="16" fill="#12211c" />
        </svg>
      ),
    },
    {
      label: "Battery",
      content: (
        <div className="grid size-full place-items-center bg-[#d5d8d6] text-[#2c302e]">
          <div className="grid h-3/4 w-4/5 content-between rounded-[6%] bg-[#33383a] p-[9%] text-[0.7em] leading-tight text-white">
            <span className="text-[1.7em] font-semibold">1 850 mAh</span>
            <span>Replace it yourself. Four screws, no glue.</span>
          </div>
        </div>
      ),
    },
    {
      label: "Display",
      content: (
        <div className="grid size-full content-between p-[9%] text-white" style={{ background: `linear-gradient(200deg, ${accent}, #33204f 85%)` }}>
          <span className="text-[2.6em] leading-none font-semibold tracking-tight">07:42</span>
          <span className="text-[0.9em] leading-snug">Tram 4 leaves in six minutes. Bring a coat.</span>
        </div>
      ),
    },
    {
      label: "Glass",
      content: <div className="size-full" style={{ background: "linear-gradient(115deg, #ffffff70, #ffffff1c 35%, #ffffff30 60%, #ffffff10)", boxShadow: "inset 0 0 0 2px #fff9" }} />,
    },
  ];
}

/** An object pulled apart in space. Drag to walk around it, and use the slider to take it apart or close it up. */
export function ExplodedView({
  layers,
  backdrop = "#e9ded3",
  ink = "#2a211c",
  accent = "#e8623a",
  separation = 0.8,
  gap = 86,
  size = 250,
  radius = 22,
  duration = 700,
}: ExplodedViewProps) {
  const id = useId();
  const [apart, setApart] = useState(separation);
  const [angle, setAngle] = useState({ x: 58, z: -38 });
  const [held, setHeld] = useState(false);
  const from = useRef({ x: 0, y: 0 });
  const parts = layers ?? sampleLayers(accent);
  const middle = (parts.length - 1) / 2;

  function drag(event: PointerEvent) {
    if (!held) return;
    const dx = event.clientX - from.current.x;
    const dy = event.clientY - from.current.y;
    from.current = { x: event.clientX, y: event.clientY };
    setAngle((a) => ({ x: Math.min(84, Math.max(8, a.x - dy * 0.35)), z: a.z - dx * 0.4 }));
  }

  return (
    <section className="relative grid size-full min-h-[34rem] grid-rows-[1fr_auto] overflow-hidden select-none" style={{ background: backdrop, color: ink, "--accent": accent } as CSSProperties}>
      <div
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = { x: e.clientX, y: e.clientY };
          setHeld(true);
        }}
        onPointerMove={drag}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        className="grid cursor-grab touch-none place-items-center perspective-[1600px] active:cursor-grabbing"
      >
        <div
          className="relative transform-3d motion-reduce:transition-none"
          style={{ width: size, height: size * 1.3, transform: `rotateX(${angle.x}deg) rotateZ(${angle.z}deg)`, transition: held ? "none" : `transform ${duration}ms cubic-bezier(.2,.9,.2,1)`, fontSize: size * 0.075 }}
        >
          <div aria-hidden className="absolute inset-0 bg-black/40 blur-2xl" style={{ borderRadius: radius, transform: `translateZ(${-middle * gap * apart - 60}px)` }} />
          {parts.map((part, i) => (
            <div
              key={part.label}
              className="absolute inset-0 transform-3d motion-reduce:transition-none"
              style={{ transform: `translateZ(${(i - middle) * (6 + (gap - 6) * apart)}px)`, transition: `transform ${duration}ms cubic-bezier(.3,1.3,.4,1) ${i * 30}ms` }}
            >
              <div className="size-full overflow-hidden shadow-[0_0_0_1px_#0002]" style={{ borderRadius: radius }}>{part.content}</div>
              <div className="absolute top-full left-full flex origin-left items-center gap-2 transition-opacity" style={{ opacity: apart > 0.3 ? 1 : 0, transform: `rotateZ(${-angle.z}deg) rotateX(${-angle.x}deg)`, fontSize: 15 }}>
                <span className="h-px w-10" style={{ background: ink }} />
                <span className="font-medium whitespace-nowrap">{part.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto mb-7 flex w-72 max-w-[80%] items-center gap-4">
        <label htmlFor={id} className="font-medium whitespace-nowrap">Take apart</label>
        <input id={id} type="range" min={0} max={1} step={0.01} value={apart} onChange={(e) => setApart(Number(e.target.value))} className="w-full accent-(--accent)" />
      </div>
    </section>
  );
}
