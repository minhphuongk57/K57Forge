import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Studio } from "@/components/studio";
import { highlight } from "@/lib/highlight";
import { getItem, items } from "@/lib/registry";
import { getSource } from "@/lib/sources";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => items.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getItem((await params).slug);
  return { title: `${item?.name} in the Studio`, description: `Change the colours, type, spacing and motion of ${item?.name}, then export the code.`, alternates: { canonical: `/library/${item?.slug}` } };
}

export default async function StudioPage({ params }: Props) {
  const item = getItem((await params).slug);
  if (!item) notFound();
  const source = getSource(item.slug);
  return <Studio key={item.slug} item={item} source={source} initial={{ code: source.tsx, html: await highlight(source.tsx, "tsx") }} />;
}
