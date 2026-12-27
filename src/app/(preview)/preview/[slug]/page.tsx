import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getItem, items } from "@/lib/registry";
import { Stage } from "./stage";

export const dynamicParams = false;
export const generateStaticParams = () => items.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return { title: `${getItem((await params).slug)?.name} preview` };
}

export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const item = getItem((await params).slug);
  if (!item) notFound();
  return <Stage item={item} />;
}
