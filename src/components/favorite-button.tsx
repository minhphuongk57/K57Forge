"use client";

import { Star } from "lucide-react";
import { toggleFavorite, useFavorites } from "@/lib/storage";

export function FavoriteButton({ slug, name, className = "", showLabel = false }: { slug: string; name: string; className?: string; showLabel?: boolean }) {
  const saved = useFavorites().includes(slug);
  return (
    <button type="button" aria-pressed={saved} aria-label={showLabel ? undefined : `Favourite ${name}`} onClick={() => toggleFavorite(slug)} className={`inline-flex items-center gap-2 font-medium ${className}`}>
      <Star size={17} aria-hidden fill={saved ? "var(--t1)" : "none"} stroke={saved ? "var(--t2)" : "currentColor"} />
      {showLabel && (saved ? "In favourites" : "Add to favourites")}
    </button>
  );
}
