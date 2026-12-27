"use client";

import dynamic from "next/dynamic";

/** The hero is an item from the library, running as it ships. */
const HeatPlate = dynamic(() => import("@registry/experimental/heat-plate").then((m) => m.HeatPlate), { ssr: false });

export function HeroPlate() {
  return <HeatPlate text="K57Forge" fontFamily="var(--font-anybody), sans-serif" fontWeight={900} steel="#a9b3b8" stamp={1.2} />;
}
