"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";

export interface MagneticButtonProps {
  label?: string;
  accent?: string;
  ink?: string;
  paper?: string;
  radius?: number;
  fontSize?: number;
  /** How far the button follows the pointer, as a share of the distance to its centre. */
  pull?: number;
  /** Fill time in milliseconds. */
  duration?: number;
  onClick?: () => void;
}

/** A button that leans toward the pointer and floods with ink from the exact point of entry. */
export function MagneticButton({
  label = "Start a project",
  accent = "#2447d8",
  ink = "#14181b",
  paper = "#f4f6f6",
  radius = 18,
  fontSize = 26,
  pull = 0.28,
  duration = 520,
  onClick,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);

  function track(event: PointerEvent<HTMLButtonElement>, entering = false) {
    const el = ref.current;
    if (!el || event.pointerType === "touch") return;
    const box = el.getBoundingClientRect();
    if (entering) {
      el.style.setProperty("--x", `${event.clientX - box.left}px`);
      el.style.setProperty("--y", `${event.clientY - box.top}px`);
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dx = (event.clientX - box.left - box.width / 2) * pull;
    const dy = (event.clientY - box.top - box.height / 2) * pull;
    el.style.translate = `${dx}px ${dy}px`;
    el.style.setProperty("--lx", `${dx * 0.5}px`);
    el.style.setProperty("--ly", `${dy * 0.5}px`);
  }

  function release() {
    const el = ref.current;
    if (!el) return;
    el.style.translate = "0px 0px";
    el.style.setProperty("--lx", "0px");
    el.style.setProperty("--ly", "0px");
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onPointerEnter={(e) => track(e, true)}
      onPointerMove={track}
      onPointerLeave={release}
      className="group relative isolate cursor-pointer overflow-hidden border-[1.5px] border-(--ink) bg-(--paper) px-[1.8em] py-[0.95em] leading-none font-semibold text-(--ink) transition-[translate,scale,color] ease-[cubic-bezier(.2,1.2,.3,1)] hover:text-(--paper) focus-visible:text-(--paper) focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-(--accent) active:scale-[.97]"
      style={
        {
          "--accent": accent,
          "--ink": ink,
          "--paper": paper,
          borderRadius: radius,
          fontSize,
          transitionDuration: `${duration * 0.6}ms`,
        } as CSSProperties
      }
    >
      <span
        aria-hidden
        className="absolute -z-10 aspect-square w-[250%] -translate-1/2 scale-0 rounded-full bg-(--accent) transition-transform ease-out group-hover:scale-100 group-focus-visible:scale-100 motion-reduce:transition-none"
        style={{ left: "var(--x, 50%)", top: "var(--y, 50%)", transitionDuration: `${duration}ms` }}
      />
      <span
        className="inline-block transition-[translate] duration-300 ease-out"
        style={{ translate: "var(--lx, 0px) var(--ly, 0px)" }}
      >
        {label}
      </span>
    </button>
  );
}
