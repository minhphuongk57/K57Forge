"use client";

import { Component, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { loaders } from "@/generated/loaders";
import { decodeValues } from "@/lib/export";
import type { PreviewMessage } from "@/lib/preview-protocol";
import type { RegistryItem, Values } from "@/lib/registry";

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p style={{ margin: "auto", padding: "2rem" }}>This preview stopped working. Reset the values or reload the page.</p> : this.props.children;
  }
}

interface View {
  Item: ComponentType<Record<string, unknown>>;
  values: Values;
  stage: "light" | "dark";
  run: number;
}

/** Runs one registry item in its own document. The platform talks to it through postMessage only. */
export function Stage({ item }: { item: RegistryItem }) {
  const [view, setView] = useState<View | null>(null);

  useEffect(() => {
    let alive = true;
    let early: PreviewMessage | null = null;
    const receive = (event: MessageEvent<PreviewMessage>) => {
      if (event.source !== window.parent || event.data?.type !== "k57forge") return;
      early = event.data;
      const { values, stage, run } = event.data;
      setView((v) => v && { ...v, values, stage, run });
    };
    addEventListener("message", receive);
    loaders[item.slug]().then((Item) => {
      if (!alive) return;
      setView({ Item, values: early?.values ?? decodeValues(item, location.hash), stage: early?.stage ?? item.stage, run: early?.run ?? 0 });
    });
    if (window.parent !== window) window.parent.postMessage({ type: "k57forge-ready" }, "*");
    return () => {
      alive = false;
      removeEventListener("message", receive);
    };
  }, [item]);

  return (
    <div className="stage" data-stage={view?.stage ?? item.stage} data-layout={item.layout} data-ready={view ? "" : undefined} style={item.backdrop && (view?.stage ?? item.stage) === item.stage ? { background: item.backdrop } : undefined}>
      {view && (
        <Boundary>
          <view.Item key={view.run} {...view.values} />
        </Boundary>
      )}
    </div>
  );
}
