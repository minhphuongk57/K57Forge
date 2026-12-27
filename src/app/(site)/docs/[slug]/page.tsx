import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { docs, type DocSlug } from "@/lib/docs";
import { content } from "./content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => docs.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: docs.find((d) => d.slug === slug)?.title };
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const at = docs.findIndex((d) => d.slug === slug);
  if (at < 0) notFound();
  const Content = content[slug as DocSlug];
  const next = docs[at + 1];
  return (
    <div className="mx-auto grid max-w-6xl gap-x-16 px-4 pt-10 pb-28 md:px-8 grid-cols-[minmax(0,1fr)] lg:grid-cols-[13rem_minmax(0,1fr)]">
      <nav aria-label="Documentation" className="mb-10 lg:sticky lg:top-24 lg:self-start">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 lg:flex-col">
          {docs.map((d) => (
            <li key={d.slug}>
              <Link href={`/docs/${d.slug}`} aria-current={d.slug === slug ? "page" : undefined} className="block py-1 text-muted hover:text-ink aria-[current]:font-semibold aria-[current]:text-ink">
                {d.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <article className="min-w-0">
        <h1 className="text-4xl font-semibold tracking-tight">{docs[at].title}</h1>
        <div className="prose mt-6">
          <Content />
        </div>
        {next && (
          <p className="mt-16 border-t border-line pt-5">
            Next: <Link href={`/docs/${next.slug}`} className="font-semibold underline underline-offset-4">{next.title}</Link>
          </p>
        )}
      </article>
    </div>
  );
}
