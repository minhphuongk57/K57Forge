"use client";

import { useEffect, useRef, useState } from "react";
import { encodeValues } from "@/lib/export";
import type { PreviewMessage } from "@/lib/preview-protocol";
import type { RegistryItem, Values } from "@/lib/registry";

interface PreviewFrameProps {
  item: RegistryItem;
  values?: Values;
  stage?: "light" | "dark";
  run?: number;
  /** Width of the simulated screen. The frame is scaled down when it does not fit. */
  viewport?: number;
  className?: string;
  frameRef?: React.RefObject<HTMLIFrameElement | null>;
}

/**
 * A registry item in a sandboxed document with an opaque origin: it cannot read the platform's page
 * or storage. Values travel by postMessage, so changing one never reloads the frame.
 */
export function PreviewFrame({ item, values, stage = item.stage, run = 0, viewport, className = "", frameRef }: PreviewFrameProps) {
  const box = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLIFrameElement>(null);
  const frame = frameRef ?? own;
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const message = useRef<PreviewMessage | null>(null);
  const [src] = useState(() => `/preview/${item.slug}${values && encodeValues(item, values) ? `#${encodeValues(item, values)}` : ""}`);

  useEffect(() => {
    message.current = values ? { type: "k57forge", values, stage, run } : null;
    if (message.current) frame.current?.contentWindow?.postMessage(message.current, "*");
  }, [values, stage, run, frame]);

  useEffect(() => {
    const ready = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.type !== "k57forge-ready") return;
      if (message.current) frame.current?.contentWindow?.postMessage(message.current, "*");
    };
    addEventListener("message", ready);
    const resize = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    resize.observe(box.current!);
    return () => {
      removeEventListener("message", ready);
      resize.disconnect();
    };
  }, [frame]);

  const width = viewport ?? size?.w ?? 0;
  const scale = size && width > size.w ? size.w / width : 1;

  return (
    <div ref={box} className={`relative overflow-hidden ${className}`}>
      {size && (
        <iframe
          ref={frame}
          src={src}
          title={`${item.name} preview`}
          sandbox="allow-scripts"
          allow="fullscreen"
          className="absolute top-0 left-1/2 origin-top border-0"
          style={{ width, height: size.h / scale, transform: `translateX(-50%) scale(${scale})` }}
        />
      )}
    </div>
  );
}
