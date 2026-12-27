import { categoryOf, techNames, type RegistryItem } from "./registry";

/** Every word has to match somewhere. Names count most, then kind and tags, then the description. */
export function search(list: RegistryItem[], query: string): RegistryItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  const scored = list.flatMap((item) => {
    const name = item.name.toLowerCase();
    const near = [item.kind, ...item.tags, ...item.effects, categoryOf(item.category).name, ...item.tech.map((t) => techNames[t])].join(" ").toLowerCase();
    const far = item.description.toLowerCase();
    let score = 0;
    for (const word of words) {
      const hit = name.startsWith(word) ? 8 : name.includes(word) ? 6 : near.includes(word) ? 3 : far.includes(word) ? 1 : 0;
      if (!hit) return [];
      score += hit;
    }
    return [{ item, score }];
  });
  return scored.sort((a, b) => b.score - a.score).map((s) => s.item);
}
