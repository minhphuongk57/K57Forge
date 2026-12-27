"use client";

import { Download } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { agentNames, agentPrompt, cssTokens, jsonTokens, reactSource, usageSource, type Agent } from "@/lib/export";
import { buildHtml, downloadBundle } from "@/lib/bundle";
import type { CodeLang } from "@/lib/highlight";
import type { ItemSource, RegistryItem, Values } from "@/lib/registry";
import { CodeView } from "./code-view";
import { CopyButton } from "./copy-button";

const tabs = ["React", "Usage", "HTML", "Tokens", "Prompt"] as const;
type Tab = (typeof tabs)[number];

interface ExportPanelProps {
  item: RegistryItem;
  source: ItemSource;
  values: Values;
  initial?: { code: string; html: string };
  className?: string;
}

/** Everything you can take away. Each tab is built from the same values the preview is showing. */
export function ExportPanel({ item, source, values, initial, className = "" }: ExportPanelProps) {
  const [tab, setTab] = useState<Tab>("React");
  const [tokens, setTokens] = useState<"css" | "json">("css");
  const [agent, setAgent] = useState<Agent>("claude-code");
  const [html, setHtml] = useState<{ values: Values; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (tab !== "HTML") return;
    let alive = true;
    buildHtml(item, source, values).then((text) => alive && setHtml({ values, text }));
    return () => {
      alive = false;
    };
  }, [tab, item, source, values]);

  const { code, lang } = useMemo((): { code: string; lang: CodeLang } => {
    switch (tab) {
      case "React":
        return { code: reactSource(item, source, values), lang: "tsx" };
      case "Usage":
        return { code: usageSource(item, values), lang: "tsx" };
      case "HTML":
        return { code: html?.text ?? "Building the page…", lang: "html" };
      case "Tokens":
        return tokens === "css" ? { code: cssTokens(item, values), lang: "css" } : { code: jsonTokens(item, values), lang: "json" };
      case "Prompt":
        return { code: agentPrompt(item, source, values, agent), lang: "markdown" };
    }
  }, [tab, item, source, values, html, tokens, agent]);

  const marked = useMemo(() => {
    if (tab !== "React") return undefined;
    const before = source.tsx.split("\n");
    return new Set(code.split("\n").flatMap((line, i) => (line === before[i] ? [] : [i + 1])));
  }, [tab, code, source]);

  const choice = "bg-transparent border border-line px-2 py-1 text-sm";

  return (
    <section aria-label="Source code and export" className={`flex min-h-0 flex-col bg-surface ${className}`}>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-line px-3 py-2">
        <div role="tablist" aria-label="Export format" className="flex flex-wrap">
          {tabs.map((t) => (
            <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className="px-2.5 py-1.5 text-sm font-medium text-muted hover:text-ink aria-selected:bg-ink aria-selected:text-bg">
              {t}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-3">
          {tab === "Tokens" && (
            <select aria-label="Token format" value={tokens} onChange={(e) => setTokens(e.target.value as "css" | "json")} className={choice}>
              <option value="css">CSS variables</option>
              <option value="json">JSON (DTCG)</option>
            </select>
          )}
          {tab === "Prompt" && (
            <select aria-label="Coding agent" value={agent} onChange={(e) => setAgent(e.target.value as Agent)} className={choice}>
              {Object.entries(agentNames).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
          <CopyButton text={() => (tab === "HTML" ? buildHtml(item, source, values) : code)} label={`Copy ${tab === "React" ? "code" : tab === "HTML" ? "page" : tab.toLowerCase()}`} className="bg-accent px-3 py-1.5 text-sm text-on-accent hover:brightness-110" />
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await downloadBundle(item, source, values).finally(() => setBusy(false));
            }}
            className="inline-flex items-center gap-2 border border-line px-3 py-1.5 text-sm font-medium hover:border-ink"
          >
            <Download size={16} aria-hidden />
            Download .zip
          </button>
        </div>
      </div>
      <CodeView code={code} lang={lang} initial={tab === "React" ? initial : undefined} marked={marked} label={`${tab} for ${item.name}`} className="min-h-0 flex-1" />
    </section>
  );
}
