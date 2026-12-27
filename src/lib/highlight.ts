import { createCssVariablesTheme, createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

export type CodeLang = "tsx" | "html" | "css" | "json" | "bash" | "markdown";

const theme = createCssVariablesTheme({ name: "forge", variablePrefix: "--code-", fontStyle: false });
let ready: Promise<HighlighterCore> | undefined;

/** Coloured with CSS variables, so one render serves both themes. Runs on the server and in the browser. */
export async function highlight(code: string, lang: CodeLang, marked: ReadonlySet<number> = new Set()): Promise<string> {
  ready ??= createHighlighterCore({
    themes: [theme],
    langs: [import("@shikijs/langs/tsx"), import("@shikijs/langs/html"), import("@shikijs/langs/css"), import("@shikijs/langs/json"), import("@shikijs/langs/bash"), import("@shikijs/langs/markdown")],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
  const highlighter = await ready;
  return highlighter.codeToHtml(code.trimEnd(), {
    lang,
    theme: "forge",
    transformers: [
      {
        pre(node) {
          delete node.properties.tabindex;
        },
        line(node, line) {
          if (marked.has(line)) this.addClassToHast(node, "marked");
        },
      },
    ],
  });
}
