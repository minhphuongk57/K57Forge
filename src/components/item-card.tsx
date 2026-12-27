"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { cardViewport, categories, techNames, type RegistryItem } from "@/lib/registry";
import { FavoriteButton } from "./favorite-button";
import { PreviewFrame } from "./preview-frame";

/** A still poster until you hover it. At most one live preview runs in the gallery at a time. */
export function Poster({ item, live = true, eager = false, className = "" }: { item: RegistryItem; live?: boolean; eager?: boolean; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <span
      className={`relative block aspect-4/3 overflow-hidden bg-surface ${className}`}
      onPointerEnter={(e) => {
        if (live && e.pointerType === "mouse") timer.current = setTimeout(() => setPlaying(true), 160);
      }}
      onPointerLeave={() => {
        clearTimeout(timer.current);
        setPlaying(false);
      }}
    >
      <img src={`/posters/${item.slug}.webp`} alt="" width={960} height={720} loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 size-full object-cover" />
      {playing && <PreviewFrame item={item} viewport={cardViewport(item)} className="absolute! inset-0 animate-[fade_.25s_.35s_both]" />}
    </span>
  );
}

export function ItemCard({ item, eager }: { item: RegistryItem; eager?: boolean }) {
  const index = categories.findIndex((c) => c.id === item.category) + 1;
  return (
    <article className="group relative">
      <Poster item={item} eager={eager} />
      <span aria-hidden className="block h-1 origin-left transition-transform duration-300 group-hover:scale-y-[2.5]" style={{ background: `var(--t${index})` }} />
      <div className="flex items-start justify-between gap-3 pt-3">
        <h3 className="text-[17px] leading-tight font-semibold">
          {/* The link covers the caption only, so the live preview above stays interactive. */}
          <Link href={`/library/${item.slug}`} className="underline-offset-4 after:absolute after:inset-x-0 after:bottom-0 after:h-16 hover:underline">
            {item.name}
          </Link>
          <span className="mt-1 block text-sm font-normal text-muted">
            {item.kind[0].toUpperCase() + item.kind.slice(1)}, {item.tech.filter((t) => t !== "react" || item.tech.length === 1).map((t) => techNames[t]).join(" and ")}
          </span>
        </h3>
        <FavoriteButton slug={item.slug} name={item.name} className="relative z-10 -mt-1.5 -mr-1.5 p-1.5 text-muted hover:text-ink" />
      </div>
    </article>
  );
}
