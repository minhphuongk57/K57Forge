import type { CSSProperties } from "react";

export interface MagazineSpreadProps {
  title?: string;
  standfirst?: string;
  body?: string[];
  pull?: string;
  byline?: string;
  paper?: string;
  ink?: string;
  accent?: string;
  titleSize?: number;
  bodySize?: number;
  columns?: number;
}

const sampleBody = [
  "The lighthouse at Skarv has not needed a keeper since 1987. A sensor the size of a matchbox does the work that used to take three families, and it has never once been drunk, lonely or late. Still, on the first of every month, Oda Lind rows out with a flask, a rag and a tin of brass polish.",
  "She is seventy-four. Her father kept the light, and his aunt before him. Nobody pays her for the trip and nobody has asked her to stop. The coastal authority, she says, sends a Christmas card addressed to the building.",
  "What does she do there? She climbs the hundred and nine steps. She cleans salt from the lens, which turns by itself now, and she writes the weather in a ledger that no ship will ever consult. Then she eats a sandwich on the gallery, facing whichever way the wind is not.",
  "“People think I am keeping the light company,” she says, pulling the oars in. “It is the other way round.” Behind her the lamp comes on, on time, to the second, for no one in particular.",
];

const css = `
.kf-spread{container-type:inline-size;background:var(--paper);color:var(--ink);font-family:Charter,"Bitstream Charter","Sitka Text",Cambria,serif}
.kf-spread-in{display:grid;gap:clamp(1.5rem,4cqw,3.5rem);padding:clamp(1.5rem,5cqw,4.5rem)}
.kf-spread h2{margin:0;font-size:clamp(3rem,calc(var(--ts)*1cqw/11),calc(var(--ts)*1px));line-height:.86;letter-spacing:-.05em;font-weight:400}
.kf-spread h2 em{display:block;padding-left:.9em;color:var(--accent)}
.kf-spread-lead{font-size:1.35em;line-height:1.4;max-width:32ch;margin:0}
.kf-spread-text{font-size:calc(var(--bs)*1px);line-height:1.55;hyphens:auto;text-wrap:pretty}
.kf-spread-text p{margin:0}
.kf-spread-text p+p{text-indent:1.4em}
.kf-spread-text p:first-child::first-letter{float:left;font-size:5.05em;line-height:.74;padding:.075em .08em 0 0;color:var(--accent)}
.kf-spread-text p:first-child::first-line{font-variant-caps:small-caps;letter-spacing:.03em}
.kf-spread blockquote{margin:1.2em 0;padding:.7em 0;border-block:2px solid var(--accent);font-size:1.75em;line-height:1.12;letter-spacing:-.02em;color:var(--accent);text-wrap:balance;break-inside:avoid}
@container (min-width:44rem){.kf-spread-in{grid-template-columns:1fr 2.4fr}.kf-spread h2{grid-column:1/-1}.kf-spread-text{columns:var(--cols);column-gap:2.2em;column-rule:1px solid color-mix(in srgb,var(--ink) 25%,transparent)}}
`;

/** An editorial layout with a drop cap, real columns and a pull quote, sized by its container. */
export function MagazineSpread({
  title = "The light, kept anyway",
  standfirst = "Once a month Oda Lind rows to a lighthouse that no longer needs her.",
  body = sampleBody,
  pull = "It has never once been drunk, lonely or late.",
  byline = "Words by Jonas Vik",
  paper = "#e9eff1",
  ink = "#1a2429",
  accent = "#b4232a",
  titleSize = 150,
  bodySize = 17,
  columns = 2,
}: MagazineSpreadProps) {
  const cut = title.indexOf(",") + 1 || title.lastIndexOf(" ") + 1;
  return (
    <article
      className="kf-spread min-h-full"
      style={{ "--paper": paper, "--ink": ink, "--accent": accent, "--ts": titleSize, "--bs": bodySize, "--cols": columns } as CSSProperties}
    >
      <style href="kf-magazine-spread" precedence="default">
        {css}
      </style>
      <div className="kf-spread-in">
        <h2>
          {title.slice(0, cut)} <em>{title.slice(cut)}</em>
        </h2>
        <div>
          <p className="kf-spread-lead">{standfirst}</p>
          <p className="mt-6">{byline}</p>
        </div>
        <div className="kf-spread-text" lang="en">
          {body.slice(0, 2).map((p) => (
            <p key={p}>{p}</p>
          ))}
          <blockquote>{pull}</blockquote>
          {body.slice(2).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
