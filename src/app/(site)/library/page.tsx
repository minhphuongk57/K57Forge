import type { Metadata } from "next";
import { Library } from "@/components/library";
import { items } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Library",
  description: `${items.length} experimental components, blocks, backgrounds, effects and templates. Free to use, with full source.`,
};

export default function LibraryPage() {
  return <Library />;
}
