"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cleanValue, encodeValues, usageSource } from "@/lib/export";
import { defaultsOf, getItem, type Value } from "@/lib/registry";
import { CodeView } from "./code-view";
import { CopyButton } from "./copy-button";
import { Inspector } from "./inspector";
import { PreviewFrame } from "./preview-frame";

const bench = [
  { slug: "width-wave", props: ["text", "color", "accent", "wide", "reach"] },
  { slug: "mercury-drops", props: ["surface", "metal", "tint", "size", "cohesion"] },
  { slug: "tension-slider", props: ["label", "accent", "stroke", "tension", "ring"] },
];

/** The whole workflow in one place: a live item, five of its controls, and the code they produce. */
export function HomeBench() {
  const [at, setAt] = useState(0);
  const { slug, props } = bench[at];
  const item = getItem(slug)!;
  const [edits, setEdits] = useState<Record<string, Record<string, Value>>>({});
  const values = useMemo(() => ({ ...defaultsOf(item), ...edits[slug] }), [item, edits, slug]);
  const code = usageSource(item, values);
  const encoded = encodeValues(item, values);

  return (
    <div>
      <div role="group" aria-label="Choose an item" className="flex flex-wrap gap-x-6">
        {bench.map((b, i) => (
          <button key={b.slug} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className="border-b-[3px] border-transparent py-2 text-lg font-medium text-muted hover:text-ink aria-pressed:border-ink aria-pressed:text-ink">
            {getItem(b.slug)!.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] bg-surface lg:grid-cols-[minmax(0,1fr)_20rem]">
        <PreviewFrame key={slug} item={item} values={values} className="h-[26rem] lg:h-[34rem]" />
        <div className="flex flex-col justify-between border-line p-5 max-lg:border-t lg:border-l">
          <Inspector item={item} values={values} only={props} onChange={(prop, value) => setEdits((e) => ({ ...e, [slug]: { ...e[slug], [prop]: cleanValue(item.controls.find((c) => c.prop === prop)!, value) } }))} />
          <Link href={`/studio/${slug}${encoded ? `#${encoded}` : ""}`} className="mt-6 font-semibold underline underline-offset-4 hover:text-accent">
            All {item.controls.length} controls in the Studio
          </Link>
        </div>
        <div className="relative border-t border-line lg:col-span-2">
          <CodeView code={code} lang="tsx" label={`Code for ${item.name}`} className="min-h-44" />
          <CopyButton text={code} label="Copy code" className="absolute top-3 right-3 bg-accent px-3 py-1.5 text-sm text-on-accent hover:brightness-110" />
        </div>
      </div>
    </div>
  );
}
