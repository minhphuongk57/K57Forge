"use client";

import { useEffect, useState } from "react";
import type { CodeLang } from "@/lib/highlight";

interface CodeViewProps {
  code: string;
  lang: CodeLang;
  /** Highlighted on the server. Used until the code changes. */
  initial?: { code: string; html: string };
  marked?: ReadonlySet<number>;
  className?: string;
  label: string;
}

/** Shows plain text at once and colours it when the highlighter has loaded. */
export function CodeView({ code, lang, initial, marked, className = "", label }: CodeViewProps) {
  const [colored, setColored] = useState<{ code: string; html: string } | undefined>(initial);

  useEffect(() => {
    if (initial?.code === code && !marked?.size) return;
    let alive = true;
    const timer = setTimeout(async () => {
      const { highlight } = await import("@/lib/highlight");
      const html = await highlight(code, lang, marked);
      if (alive) setColored({ code, html });
    }, 60);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [code, lang, marked, initial]);

  const html = initial?.code === code && !marked?.size ? initial.html : colored?.code === code ? colored.html : null;
  return (
    <div tabIndex={0} role="region" aria-label={label} className={`code overflow-auto ${className}`}>
      {html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <pre className="px-5!">{code}</pre>}
    </div>
  );
}
