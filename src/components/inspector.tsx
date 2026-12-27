"use client";

import { useId } from "react";
import { groupNames, type Control, type ControlGroup, type RegistryItem, type Value, type Values } from "@/lib/registry";

const order: ControlGroup[] = ["content", "color", "type", "layout", "surface", "motion"];

function Field({ control, value, onChange }: { control: Control; value: Value; onChange: (value: Value) => void }) {
  const id = useId();
  const changed = value !== control.default;
  const label = (
    <label htmlFor={id} className="flex items-center gap-2 text-sm">
      {control.label}
      {changed && <span className="size-1.5 bg-(--t2)" title="Changed" />}
    </label>
  );

  if (control.type === "color") {
    return (
      <div className="flex items-center justify-between gap-3 py-1">
        {label}
        <span className="flex items-center gap-2">
          <input
            aria-label={`${control.label} hex value`}
            key={value as string}
            defaultValue={value as string}
            onChange={(e) => /^#[0-9a-f]{6}$/i.test(e.target.value) && onChange(e.target.value.toLowerCase())}
            onBlur={(e) => (e.target.value = value as string)}
            spellCheck={false}
            className="w-[5.2rem] bg-transparent text-right font-mono text-[13px] text-muted focus:text-ink"
          />
          <input id={id} type="color" value={value as string} onChange={(e) => onChange(e.target.value)} className="h-7 w-10 cursor-pointer border border-line bg-transparent p-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0" />
        </span>
      </div>
    );
  }
  if (control.type === "range") {
    const n = value as number;
    return (
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 pt-1.5">
        {label}
        <span className="flex items-baseline font-mono text-[13px]">
          <input
            type="number"
            aria-label={`${control.label} value`}
            min={control.min}
            max={control.max}
            step={control.step}
            value={n}
            onChange={(e) => e.target.value !== "" && onChange(Number(e.target.value))}
            className="h-6 w-16 [appearance:textfield] bg-transparent text-right [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="min-w-4 text-muted">{control.unit}</span>
        </span>
        <input
          id={id}
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={n}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slide col-span-2"
          style={{ "--at": `${((n - control.min!) / (control.max! - control.min!)) * 100}%` } as React.CSSProperties}
        />
      </div>
    );
  }
  if (control.type === "boolean") {
    return (
      <div className="flex items-center justify-between py-1.5">
        {label}
        <input id={id} type="checkbox" checked={value as boolean} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-(--ink)" />
      </div>
    );
  }
  if (control.type === "select") {
    return (
      <div className="flex items-center justify-between py-1.5">
        {label}
        <select id={id} value={value as string} onChange={(e) => onChange(e.target.value)} className="border border-line bg-raised px-2 py-1 text-sm">
          {control.options!.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
    );
  }
  return (
    <div className="grid gap-1 py-1.5">
      {label}
      <textarea id={id} rows={(value as string).length > 34 ? 3 : 1} value={value as string} onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))} className="field-sizing-content w-full resize-none border border-line bg-raised px-2.5 py-1.5 text-sm" />
    </div>
  );
}

/** Built from the item's schema. There is no per-component editor anywhere. */
export function Inspector({ item, values, onChange, only }: { item: RegistryItem; values: Values; onChange: (prop: string, value: Value) => void; only?: string[] }) {
  if (only) {
    return (
      <div className="grid gap-1">
        {only.map((prop) => {
          const control = item.controls.find((c) => c.prop === prop)!;
          return <Field key={prop} control={control} value={values[prop]} onChange={(v) => onChange(prop, v)} />;
        })}
      </div>
    );
  }
  return (
    <div>
      {order.map((group) => {
        const controls = item.controls.filter((c) => c.group === group);
        if (!controls.length) return null;
        return (
          <fieldset key={group} className="border-b border-line px-4 pt-3 pb-4 last:border-0">
            <legend className="float-left mb-2 w-full text-sm font-semibold">{groupNames[group]}</legend>
            <div className="clear-both grid gap-1">
              {controls.map((control) => (
                <Field key={control.prop} control={control} value={values[control.prop]} onChange={(v) => onChange(control.prop, v)} />
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
