"use client";

import { Maximize, Moon, RotateCcw, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { defaultsOf, type ItemSource, type RegistryItem } from "@/lib/registry";
import { visit } from "@/lib/storage";
import { ExportPanel } from "./export-panel";
import { PreviewFrame } from "./preview-frame";
import { ViewportSwitch, viewportWidth, type Viewport } from "./viewport-switch";

/** Preview and source of one item, behind two tabs. */
export function DetailWorkbench({ item, source, initial, color }: { item: RegistryItem; source: ItemSource; initial: { code: string; html: string }; color: string }) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [stage, setStage] = useState(item.stage);
  const [run, setRun] = useState(0);
  const [values] = useState(() => defaultsOf(item));
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => visit(item.slug), [item.slug]);

  const icon = "grid size-9 place-items-center text-muted hover:text-ink";
  return (
    <div className="border-t-4" style={{ borderColor: color }}>
      <div className="flex flex-wrap items-center justify-between gap-2 bg-surface px-2 py-1.5">
        <div role="tablist" aria-label="View" className="flex">
          {(["preview", "code"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className="px-4 py-2 font-medium text-muted hover:text-ink aria-selected:bg-ink aria-selected:text-bg">
              {t === "preview" ? "Preview" : "Code"}
            </button>
          ))}
        </div>
        {tab === "preview" && (
          <div className="flex items-center">
            <button type="button" onClick={() => setRun(run + 1)} aria-label="Replay from the start" title="Replay from the start" className={icon}><RotateCcw size={17} aria-hidden /></button>
            <button type="button" onClick={() => setStage(stage === "dark" ? "light" : "dark")} aria-label={`Use a ${stage === "dark" ? "light" : "dark"} background`} title="Background" className={icon}>
              {stage === "dark" ? <Sun size={17} aria-hidden /> : <Moon size={17} aria-hidden />}
            </button>
            <span className="mx-1 hidden md:block"><ViewportSwitch value={viewport} onChange={setViewport} /></span>
            <button type="button" onClick={() => (frame.current?.requestFullscreen ? frame.current.requestFullscreen() : window.open(`/preview/${item.slug}`))} aria-label="Fullscreen" title="Fullscreen" className={icon}><Maximize size={17} aria-hidden /></button>
          </div>
        )}
      </div>
      {tab === "preview" ? (
        <PreviewFrame item={item} values={values} stage={stage} run={run} viewport={viewportWidth(viewport, false)} frameRef={frame} className="h-[min(74vh,46rem)] min-h-96 bg-raised" />
      ) : (
        <ExportPanel item={item} source={source} values={values} initial={initial} className="h-[min(74vh,46rem)]" />
      )}
    </div>
  );
}
