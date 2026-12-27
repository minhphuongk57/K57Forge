import "server-only";
import data from "@/generated/sources.json";
import type { ItemSource } from "./registry";

const sources = data as Record<string, ItemSource>;

export const getSource = (slug: string): ItemSource => sources[slug];
