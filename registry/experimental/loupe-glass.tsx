"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export interface LoupeGlassProps {
  /** Rendered twice: once as is, and once magnified under the glass. Keep it free of ids and form fields. */
  children?: ReactNode;
  heading?: string;
  paper?: string;
  ink?: string;
  accent?: string;
  rim?: string;
  size?: number;
  zoom?: number;
  /** Strength of the colour fringe at the edge of the lens. */
  fringe?: number;
  /** How quickly the glass catches up with the pointer. */
  follow?: number;
}

function FinePrint({ heading, accent }: { heading: string; accent: string }) {
  const clauses = [
    ["Clause 1", "The tenant may keep one piano, provided it is played badly only between the hours of ten and noon."],
    ["Clause 2", "Pigeons are not considered guests. Pigeons who return daily for more than a month are considered family."],
    ["Clause 3", "The landlord will repair the radiator. The landlord has always been going to repair the radiator."],
    ["Clause 4", "Any soup made in the shared kitchen is subject to a tasting right, not to exceed two spoons per floor."],
    ["Clause 5", "The view of the river is included in the rent on clear days. No refund is given for fog."],
    ["Clause 6", "Whoever is reading this has the right to a biscuit. Ask at the desk and mention clause six."],
  ];
  return (
    <div className="mx-auto grid h-full max-w-3xl content-center gap-8 p-8">
      <p className="text-[clamp(2.4rem,7vw,5rem)] leading-[.92] font-semibold tracking-tight">{heading}</p>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
        {clauses.map(([title, text], i) => (
          <p key={title} className="m-0 text-[7.5px] leading-[1.5]">
            <strong className="block" style={{ color: i === 5 ? accent : undefined }}>{title}</strong>
            {text}
          </p>
        ))}
      </div>
    </div>
  );
}

/** A heavy glass loupe over any content. Drag it, or push it with the arrow keys, to read the fine print. */
export function LoupeGlass({
  children,
  heading = "Please read the small print",
  paper = "#f4ead9",
  ink = "#33261a",
  accent = "#bb2d1b",
  rim = "#2e2a27",
  size = 230,
  zoom = 2.6,
  fringe = 5,
  follow = 0.16,
}: LoupeGlassProps) {
  const root = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const goal = useRef({ x: 0.68, y: 0.66, wake: () => {} });

  useEffect(() => {
    const host = root.current!;
    const g = goal.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = g.x * host.clientWidth;
    let y = g.y * host.clientHeight;
    let frame = 0;
    const place = () => {
      const tx = g.x * host.clientWidth;
      const ty = g.y * host.clientHeight;
      x += (tx - x) * (still ? 1 : follow);
      y += (ty - y) * (still ? 1 : follow);
      lens.current!.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`;
      Object.assign(copy.current!.style, {
        width: `${host.clientWidth}px`,
        height: `${host.clientHeight}px`,
        transform: `translate(${size / 2 - x * zoom}px, ${size / 2 - y * zoom}px) scale(${zoom})`,
      });
      frame = Math.hypot(tx - x, ty - y) > 0.2 ? requestAnimationFrame(place) : 0;
    };
    g.wake = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    place();
    const resize = new ResizeObserver(g.wake);
    resize.observe(host);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [size, zoom, follow]);

  function aim(x: number, y: number) {
    Object.assign(goal.current, { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) });
    goal.current.wake();
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    aim((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  }

  function key(event: KeyboardEvent) {
    const move = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[event.key];
    if (!move) return;
    event.preventDefault();
    aim(goal.current.x + move[0], goal.current.y + move[1]);
  }

  const content = children ?? <FinePrint heading={heading} accent={accent} />;

  return (
    <div ref={root} onPointerMove={point} onPointerDown={point} className="relative size-full min-h-[30rem] cursor-none touch-none overflow-hidden" style={{ background: paper, color: ink }}>
      {content}
      <div
        ref={lens}
        role="group"
        tabIndex={0}
        aria-label="Magnifying glass. Move it with the arrow keys."
        onKeyDown={key}
        className="group absolute top-0 left-0 rounded-full outline-none"
        style={{ width: size, height: size, boxShadow: `0 0 0 ${size * 0.035}px ${rim}, 0 0 0 ${size * 0.045}px #fff5, 0 ${size * 0.14}px ${size * 0.2}px #0006` }}
      >
        <div aria-hidden inert className="absolute inset-0 overflow-hidden rounded-full" style={{ background: paper }}>
          <div ref={copy} className="absolute top-0 left-0 origin-top-left">{content}</div>
        </div>
        <div
          aria-hidden
          className="absolute inset-0 rounded-full group-focus-visible:outline-4 group-focus-visible:outline-offset-[10px]"
          style={{
            outlineColor: accent,
            background: "radial-gradient(circle at 24% 14%, #fff8, #fff0 16%), radial-gradient(circle at 70% 82%, #fff5, #fff0 22%), radial-gradient(circle, #0000 58%, #0003 72%)",
            boxShadow: `inset ${fringe}px 0 ${fringe * 1.6}px -${fringe / 3}px #f048, inset -${fringe}px 0 ${fringe * 1.6}px -${fringe / 3}px #08f8, inset 0 0 ${size * 0.05}px #0007`,
          }}
        />
      </div>
    </div>
  );
}
