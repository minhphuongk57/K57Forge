import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { DetailWorkbench } from "@/components/detail-workbench";
import { FavoriteButton } from "@/components/favorite-button";
import { ItemCard } from "@/components/item-card";
import { installCommand, shadcnCommand } from "@/lib/export";
import { highlight } from "@/lib/highlight";
import { categories, categoryOf, getItem, items, techNames, type RegistryItem } from "@/lib/registry";
import { site } from "@/lib/site";
import { getSource } from "@/lib/sources";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => items.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getItem((await params).slug);
  if (!item) return {};
  return { title: item.name, description: item.description, alternates: { canonical: `/library/${item.slug}` } };
}

function related(item: RegistryItem) {
  const score = (other: RegistryItem) =>
    (other.category === item.category ? 2 : 0) + other.effects.filter((e) => item.effects.includes(e)).length + other.tech.filter((t) => t !== "react" && item.tech.includes(t)).length;
  return items
    .filter((i) => i.slug !== item.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 4);
}

function Command({ command, note }: { command: string; note: string }) {
  return (
    <div>
      <p className="mb-1.5 text-sm text-muted">{note}</p>
      <div className="flex items-center justify-between gap-3 bg-surface py-1.5 pr-1.5 pl-4">
        <code className="min-w-0 overflow-x-auto py-1.5 font-mono text-[13px] whitespace-nowrap">{command}</code>
        <CopyButton text={command} className="shrink-0 px-2.5 py-1.5 text-sm hover:bg-raised" />
      </div>
    </div>
  );
}

export default async function ItemPage({ params }: Props) {
  const item = getItem((await params).slug);
  if (!item) notFound();
  const source = getSource(item.slug);
  const category = categoryOf(item.category);
  const index = categories.indexOf(category) + 1;
  const install = installCommand(item);

  return (
    <div className="px-4 pt-6 pb-24 md:px-8">
      <nav aria-label="Breadcrumb" className="text-[15px] text-muted">
        <Link href="/library" className="hover:text-ink hover:underline">Library</Link>
        <span aria-hidden> / </span>
        <Link href={`/library?category=${category.id}`} className="hover:text-ink hover:underline">{category.name}</Link>
      </nav>
      <header className="mt-3 mb-6 grid items-end gap-x-12 gap-y-4 lg:grid-cols-[auto_1fr_auto]">
        <h1 className="display hammer text-5xl [--w:90%] md:text-7xl">{item.name}</h1>
        <p className="max-w-[52ch] text-lg leading-snug">{item.description}</p>
        <div className="flex flex-wrap items-center gap-2">
          <FavoriteButton slug={item.slug} name={item.name} showLabel className="border border-line px-4 py-2.5 hover:border-ink" />
          <Link href={`/studio/${item.slug}`} className="bg-ink px-5 py-2.5 font-semibold text-bg hover:bg-accent hover:text-on-accent">
            Customize in Studio
          </Link>
        </div>
      </header>

      <DetailWorkbench item={item} source={source} initial={{ code: source.tsx, html: await highlight(source.tsx, "tsx") }} color={`var(--t${index})`} />

      <div className="mt-14 grid gap-x-16 gap-y-12 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Add it to your project</h2>
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5">
            <Command command={shadcnCommand(item, site.url)} note="With the shadcn CLI. It copies the file and installs what it needs." />
            {install && <Command command={install} note="Or copy the code above yourself, and install its dependencies." />}
          </div>
          <p className="mt-5 max-w-[60ch] leading-relaxed text-muted">
            Needs React 19 and Tailwind CSS 4{item.static ? ". This one also exports as plain HTML and CSS, with no JavaScript at all." : ". The HTML tab gives you a page that runs without a build step."}
          </p>

          <h2 className="mt-12 text-2xl font-semibold tracking-tight">Props you can set</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-md border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-ink">
                  <th scope="col" className="py-2 pr-4 font-semibold">Prop</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">What it does</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Default</th>
                </tr>
              </thead>
              <tbody>
                {item.controls.map((c) => (
                  <tr key={c.prop} className="border-b border-line align-top">
                    <td className="py-2 pr-4 font-mono text-[13px]">{c.prop}</td>
                    <td className="py-2 pr-4">
                      {c.label}
                      {c.type === "range" && <span className="text-muted">, {c.min} to {c.max}{c.unit && ` ${c.unit}`}</span>}
                    </td>
                    <td className="max-w-60 truncate py-2 pr-4 font-mono text-[13px]">
                      {c.type === "color" && <span aria-hidden className="mr-2 inline-block size-3 border border-line align-[-1px]" style={{ background: c.default as string }} />}
                      {String(c.default)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Good to know</h2>
          <dl className="mt-5 grid gap-5 leading-relaxed [&_dt]:font-semibold">
            <div><dt>Accessibility</dt><dd className="max-w-[56ch]">{item.a11y}</dd></div>
            <div><dt>Built with</dt><dd>{item.tech.map((t) => techNames[t]).join(", ")}, in {item.lines} lines</dd></div>
            <div>
              <dt>Tags</dt>
              <dd className="flex flex-wrap gap-x-3">
                {item.tags.map((t) => (
                  <Link key={t} href={`/library?q=${encodeURIComponent(t)}`} className="underline decoration-line underline-offset-4 hover:decoration-ink">{t}</Link>
                ))}
              </dd>
            </div>
            <div>
              <dt>Licence</dt>
              <dd>
                {item.license}, original work for K57Forge.
                {item.credits.map((c) => (
                  <span key={c.url} className="block"><a href={c.url} className="underline underline-offset-4">{c.name}</a>, {c.license}</span>
                ))}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-20">
        <h2 className="text-2xl font-semibold tracking-tight">Close to this one</h2>
        <ul className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {related(item).map((other) => (
            <li key={other.slug}><ItemCard item={other} /></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
