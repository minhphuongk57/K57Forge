"use client";

import Link from "next/link";
import { useState } from "react";
import { categories, items } from "@/lib/registry";

const dark = [2, 3, 4, 5];

/** The seven categories as a steel temper chart. The strip you point at opens up. */
export function TemperChart() {
  const [open, setOpen] = useState(5);
  return (
    <ul className="flex flex-col lg:h-[30rem] lg:flex-row">
      {categories.map((c, i) => {
        const inside = items.filter((item) => item.category === c.id);
        const active = open === i;
        return (
          <li
            key={c.id}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
            className="relative overflow-hidden transition-[flex-grow] duration-500 ease-[cubic-bezier(.2,.9,.2,1)] lg:min-w-0 lg:basis-0"
            style={{ flexGrow: active ? 5 : 1, background: `var(--t${i + 1})`, color: dark.includes(i) ? "#fff" : "#14191c" }}
          >
            <Link href={`/library?category=${c.id}`} onFocus={() => setOpen(i)} className="flex h-full min-h-20 flex-col justify-between p-4 focus-visible:-outline-offset-8 focus-visible:outline-current">
              <span className="flex justify-between font-mono text-[13px] whitespace-nowrap">
                <span>{c.degrees} °C</span>
                <span className="lg:hidden">{inside.length} items</span>
              </span>
              <span className={`display text-4xl whitespace-nowrap transition-[font-stretch] duration-500 lg:absolute lg:bottom-4 lg:left-4 lg:origin-bottom-left ${active ? "[--w:110%] lg:text-6xl" : "[--w:75%] lg:translate-x-[1em] lg:-rotate-90"}`}>{c.name}</span>
            </Link>
            {active && (
              <div className="pointer-events-none absolute inset-x-4 top-12 hidden animate-[fade_.4s_.15s_both] lg:block">
                <p className="max-w-[34ch] text-lg leading-snug">{c.blurb}</p>
                <div className="mt-6 flex gap-3">
                  {inside.slice(0, 3).map((item) => (
                    <img key={item.slug} src={`/posters/${item.slug}.webp`} alt="" width={960} height={720} loading="lazy" className="aspect-4/3 min-w-0 flex-1 object-cover" />
                  ))}
                </div>
                <p className="mt-3">{inside.length} items</p>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
