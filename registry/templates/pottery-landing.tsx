import type { CSSProperties } from "react";

export interface PotteryLandingProps {
  brand?: string;
  headline?: string;
  intro?: string;
  action?: string;
  clay?: string;
  glaze?: string;
  slip?: string;
  ink?: string;
  headlineSize?: number;
  radius?: number;
  spacing?: number;
}

const css = `
.kf-pots{container-type:inline-size;background:var(--slip);color:var(--ink)}
.kf-pots a{color:inherit}
.kf-pots :is(a,summary):focus-visible{outline:3px solid var(--glaze);outline-offset:4px}
.kf-pots h1{font-size:clamp(3rem,calc(var(--hs)*1cqw/12.5),calc(var(--hs)*1px));line-height:.9;letter-spacing:-.05em;font-weight:600;text-wrap:balance}
.kf-pots-shelf svg{transition:rotate .5s cubic-bezier(.3,1.8,.4,1);transform-origin:50% 96%;transform-box:fill-box}
.kf-pots-shelf a:is(:hover,:focus-visible) svg{rotate:-5deg}
@media (prefers-reduced-motion:reduce){.kf-pots *{transition:none!important}}
`;

const courses = [
  { name: "First bowls", when: "Saturdays, 10:00 to 13:00", price: "€58", note: "Three hours, two bowls, no experience. We glaze and fire them for you.", path: "M12 62 C16 96 36 112 60 112 C84 112 104 96 108 62 Z" },
  { name: "Six weeks on the wheel", when: "Tuesdays, 18:30", price: "€290", note: "Learn to centre, pull and trim. You leave with a set of four cups that match, more or less.", path: "M34 30 H86 L80 112 H40 Z M86 46 C112 44 110 86 82 84 L83 76 C98 76 98 54 85 55 Z" },
  { name: "Open studio", when: "Every day until 22:00", price: "€120 a month", note: "Your own shelf, 10 kg of clay and a key. Best for people who have already ruined a few pots.", path: "M46 14 H74 V34 C104 48 104 100 78 112 H42 C16 100 16 48 46 34 Z" },
];

const questions = [
  ["What should I wear?", "Clothes you do not mind washing. We have aprons, but clay finds a way around them."],
  ["When can I pick up my pots?", "About three weeks after your class. Clay has to dry slowly, then it is fired twice."],
  ["Can I bring children?", "From age eight, on Saturday mornings. Younger ones tend to eat the slip."],
];

/** A landing page for a small pottery school: one offer, three courses, the questions people really ask. */
export function PotteryLanding({
  brand = "Leem & Vuur",
  headline = "Make a bowl. Eat soup from it by May.",
  intro = "A pottery school in an old tram shed, with eleven wheels, two kilns and very patient teachers.",
  action = "Pick a class",
  clay = "#c8643c",
  glaze = "#1f5f5b",
  slip = "#efe3d3",
  ink = "#21130c",
  headlineSize = 136,
  radius = 200,
  spacing = 96,
}: PotteryLandingProps) {
  return (
    <div
      className="kf-pots min-h-full"
      style={{ "--clay": clay, "--glaze": glaze, "--slip": slip, "--ink": ink, "--hs": headlineSize, "--gap": `${spacing}px` } as CSSProperties}
    >
      <style href="kf-pottery-landing" precedence="default">
        {css}
      </style>
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-6 md:px-12">
        <a href="#top" className="text-xl font-semibold tracking-tight no-underline">{brand}</a>
        <nav aria-label="Main" className="flex gap-6 text-[15px] font-medium">
          <a href="#classes">Classes</a>
          <a href="#questions">Questions</a>
          <a href="#visit">Visit</a>
        </nav>
      </header>

      <main id="top">
        <section className="grid items-end gap-10 px-5 pt-8 md:grid-cols-[1.5fr_1fr] md:px-12" style={{ paddingBottom: spacing }}>
          <div>
            <h1 className="m-0">{headline}</h1>
            <p className="mt-8 max-w-[42ch] text-xl leading-relaxed">{intro}</p>
            <a href="#classes" className="mt-8 inline-block rounded-full bg-(--glaze) px-7 py-4 text-lg font-semibold no-underline hover:brightness-115" style={{ color: slip }}>
              {action}
            </a>
          </div>
          <div className="relative aspect-4/5 w-full overflow-hidden bg-(--clay)" style={{ borderRadius: `${radius}px ${radius}px 0 0` }}>
            <svg viewBox="0 0 320 400" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" role="img" aria-label="A glazed bowl on a turning wheel">
              <ellipse cx="160" cy="352" rx="150" ry="26" fill={ink} opacity=".85" />
              <ellipse cx="160" cy="344" rx="150" ry="26" fill="#6b4632" />
              <path d="M52 196c6 84 44 140 84 146h48c40-6 78-62 84-146z" fill={slip} />
              <path d="M52 196c2 30 8 56 18 78 14-10 22 12 36 2s20-16 34 0 26 8 38-4 24 14 38 4 20 4 34-4c10-22 16-46 18-76z" fill={glaze} />
              <ellipse cx="160" cy="196" rx="108" ry="24" fill={glaze} />
              <ellipse cx="160" cy="199" rx="97" ry="18" fill={ink} opacity=".45" />
              <path d="M84 232c6 42 24 74 40 92" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".4" />
            </svg>
          </div>
        </section>

        <section id="classes" className="kf-pots-shelf bg-(--glaze) px-5 md:px-12" style={{ color: slip, paddingBlock: spacing }}>
          <h2 className="m-0 mb-12 text-5xl font-semibold tracking-tight">Three ways to start</h2>
          <ul className="m-0 grid list-none gap-10 p-0 md:grid-cols-3">
            {courses.map((c) => (
              <li key={c.name}>
                <a href="#visit" className="block no-underline">
                  <svg viewBox="0 0 120 120" className="block w-36" fill={clay} aria-hidden>
                    <path d={c.path} fillRule="evenodd" />
                  </svg>
                  <span className="block h-2.5 w-full bg-(--ink)" />
                  <span className="mt-5 block text-2xl font-semibold tracking-tight">{c.name}</span>
                  <span className="mt-1 block">{c.when}</span>
                  <span className="mt-4 block max-w-[36ch] leading-relaxed">{c.note}</span>
                  <span className="mt-4 block text-xl font-semibold">{c.price}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="questions" className="grid gap-10 px-5 md:grid-cols-[1fr_1.6fr] md:px-12" style={{ paddingBlock: spacing }}>
          <h2 className="m-0 max-w-[10ch] text-5xl leading-none font-semibold tracking-tight">Before you get muddy</h2>
          <div>
            {questions.map(([q, a]) => (
              <details key={q} className="group border-t-2 border-(--ink) py-5 last:border-b-2">
                <summary className="flex cursor-pointer list-none justify-between text-xl font-semibold">
                  {q}
                  <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 mb-1 max-w-[56ch] leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer id="visit" className="grid gap-8 bg-(--clay) px-5 py-14 text-(--ink) md:grid-cols-3 md:px-12">
        <p className="m-0 text-3xl leading-tight font-semibold tracking-tight">Come and see the kilns.</p>
        <address className="leading-relaxed not-italic">Tramweg 14, hall B<br />Open every day, 9:00 to 22:00</address>
        <p className="m-0 leading-relaxed"><a href="mailto:hello@example.com">hello@example.com</a><br />We answer within a day, usually with clay on the keyboard.</p>
      </footer>
    </div>
  );
}
