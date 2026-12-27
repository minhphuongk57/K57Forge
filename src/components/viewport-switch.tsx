"use client";

import { Monitor, Smartphone, Tablet } from "lucide-react";

export type Viewport = "desktop" | "tablet" | "mobile";
export const viewportWidth = (v: Viewport, fill: boolean) => ({ desktop: fill ? 1280 : undefined, tablet: 820, mobile: 390 })[v];

const options = [
  { id: "desktop", Icon: Monitor, label: "Desktop" },
  { id: "tablet", Icon: Tablet, label: "Tablet, 820 pixels" },
  { id: "mobile", Icon: Smartphone, label: "Mobile, 390 pixels" },
] as const;

export function ViewportSwitch({ value, onChange }: { value: Viewport; onChange: (v: Viewport) => void }) {
  return (
    <div role="group" aria-label="Screen size" className="flex">
      {options.map(({ id, Icon, label }) => (
        <button key={id} type="button" aria-pressed={value === id} aria-label={label} title={label} onClick={() => onChange(id)} className="grid size-9 place-items-center text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-bg">
          <Icon size={17} aria-hidden />
        </button>
      ))}
    </div>
  );
}
