export const docs = [
  { slug: "start", title: "Getting started" },
  { slug: "studio", title: "Using the Studio" },
  { slug: "agents", title: "With coding agents" },
  { slug: "performance", title: "Performance and access" },
  { slug: "registry", title: "Registry format" },
  { slug: "contributing", title: "Adding an item" },
  { slug: "licences", title: "Licences" },
] as const;

export type DocSlug = (typeof docs)[number]["slug"];
