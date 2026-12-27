"use client";

import { useId, useRef, type ReactNode } from "react";

export interface ApertureDialogProps {
  trigger?: string;
  title?: string;
  children?: ReactNode;
  confirm?: string;
  cancel?: string;
  surface?: string;
  ink?: string;
  accent?: string;
  width?: number;
  radius?: number;
  duration?: number;
  onConfirm?: () => void;
}

/** A modal that opens as a circular aperture from the button that called it, and closes back into it. */
export function ApertureDialog({
  trigger = "Delete workspace",
  title = "Delete “Night Shift”?",
  children,
  confirm = "Delete workspace",
  cancel = "Keep it",
  surface = "#ffd447",
  ink = "#1d1804",
  accent = "#1d1804",
  width = 460,
  radius = 24,
  duration = 480,
  onConfirm,
}: ApertureDialogProps) {
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  function iris(direction: "normal" | "reverse") {
    const el = dialog.current!;
    const from = button.current!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const x = from.left + from.width / 2 - box.left;
    const y = from.top + from.height / 2 - box.top;
    const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    return el.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: still ? 0 : duration, easing: "cubic-bezier(.65,0,.2,1)", direction, fill: "both" },
    );
  }

  function open() {
    dialog.current?.showModal();
    // Drop the clip once open, so focus rings and shadows are not cut.
    iris("normal").finished.then((a) => a.cancel(), () => {});
  }

  async function close(confirmed: boolean) {
    const animation = iris("reverse");
    await animation.finished.catch(() => {});
    dialog.current?.close();
    animation.cancel();
    if (confirmed) onConfirm?.();
  }

  const action = "cursor-pointer rounded-full px-5 py-3 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-current";

  return (
    <>
      <button ref={button} type="button" onClick={open} aria-haspopup="dialog" className={action} style={{ background: surface, color: ink }}>
        {trigger}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={id}
        onCancel={(e) => {
          e.preventDefault();
          close(false);
        }}
        onClick={(e) => e.target === e.currentTarget && close(false)}
        className="m-auto max-w-[calc(100vw-2rem)] backdrop:bg-black/55"
        style={{ width, background: surface, color: ink, borderRadius: radius }}
      >
        <div className="p-8">
          <h2 id={id} className="text-4xl leading-[1.02] font-semibold tracking-tight text-balance">{title}</h2>
          <div className="mt-4 max-w-[44ch] leading-relaxed">
            {children ?? "This removes 14 boards and their comments for all 6 members. You can restore it from the archive for 30 days."}
          </div>
          <div className="mt-9 flex flex-wrap gap-2">
            <button type="button" onClick={() => close(true)} className={action} style={{ background: accent, color: surface, outlineColor: ink }}>
              {confirm}
            </button>
            <button type="button" autoFocus onClick={() => close(false)} className={action} style={{ boxShadow: `inset 0 0 0 1.5px ${ink}` }}>
              {cancel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
