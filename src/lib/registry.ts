import data from "@/generated/registry.json";

export type Category = "components" | "blocks" | "backgrounds" | "motion" | "typography" | "experimental" | "templates";
export type Tech = "css" | "react" | "motion" | "canvas" | "webgl" | "three" | "svg";
export type ControlGroup = "content" | "color" | "type" | "layout" | "surface" | "motion";
export type Value = string | number | boolean;
export type Values = Record<string, Value>;

export interface Control {
  prop: string;
  label: string;
  type: "color" | "range" | "text" | "select" | "boolean";
  group: ControlGroup;
  default: Value;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: string[];
}

export interface RegistryItem {
  slug: string;
  /** Name of the exported React component. */
  component: string;
  name: string;
  category: Category;
  kind: string;
  description: string;
  tags: string[];
  tech: Tech[];
  effects: string[];
  frameworks: ("react" | "html")[];
  featured: boolean;
  /** True when the item renders to plain HTML and CSS with no JavaScript. */
  static: boolean;
  /** Entrance animation: the preview offers a replay button. */
  replay?: boolean;
  stage: "light" | "dark";
  /** Preview background shown while the stage is on its default side. */
  backdrop?: string;
  layout: "center" | "top" | "low" | "wide" | "fill" | "scroll";
  a11y: string;
  license: string;
  credits: { name: string; license: string; url: string }[];
  dependencies: Record<string, string>;
  controls: Control[];
  lines: number;
}

export interface ItemSource {
  tsx: string;
  js: string;
}

export const items = data as unknown as RegistryItem[];

export const getItem = (slug: string) => items.find((item) => item.slug === slug);

/** Each category wears one of the colours steel turns as it is tempered, coolest first. */
export const categories: { id: Category; name: string; blurb: string; degrees: number }[] = [
  { id: "components", name: "Components", blurb: "Buttons, inputs, switches, dialogs and menus with a physical side.", degrees: 205 },
  { id: "blocks", name: "Blocks", blurb: "Whole sections: heroes, pricing, sign-in, statistics, footers.", degrees: 235 },
  { id: "backgrounds", name: "Backgrounds", blurb: "Shaders, particles, grids and grain to put behind your content.", degrees: 260 },
  { id: "motion", name: "Motion", blurb: "Scroll, cursor and transition effects you can wrap around anything.", degrees: 280 },
  { id: "typography", name: "Typography", blurb: "Headlines that flex, flip, swing and decode.", degrees: 295 },
  { id: "experimental", name: "Experimental", blurb: "Liquid metal, cloth, glass and objects you can pull apart.", degrees: 310 },
  { id: "templates", name: "Templates", blurb: "Complete starter pages for shops, studios and people.", degrees: 340 },
];

export const categoryOf = (id: Category) => categories.find((c) => c.id === id)!;

export const techNames: Record<Tech, string> = {
  css: "CSS",
  react: "React",
  motion: "Motion",
  canvas: "Canvas",
  webgl: "WebGL",
  three: "three.js",
  svg: "SVG",
};

export const groupNames: Record<ControlGroup, string> = {
  content: "Content",
  color: "Colour",
  type: "Type",
  layout: "Layout",
  surface: "Surface",
  motion: "Motion",
};

/** Screen width used for posters and gallery previews. Small parts get a smaller screen, so they fill the card. */
export const cardViewport = (item: RegistryItem) => (["center", "top", "low"].includes(item.layout) && item.category !== "typography" ? 640 : 960);

export const defaultsOf = (item: RegistryItem): Values => Object.fromEntries(item.controls.map((c) => [c.prop, c.default]));

export const collections: { id: string; title: string; body: string; slugs: string[] }[] = [
  {
    id: "weight",
    title: "Things with weight",
    body: "Parts that obey some physics. Pull them, throw them, let go and see.",
    slugs: ["letter-marbles", "cloth-flag", "tension-slider", "matcap-knot"],
  },
  {
    id: "no-js",
    title: "Not a line of JavaScript",
    body: "Switches, drawers and peeling corners, made from HTML and CSS alone.",
    slugs: ["flat-file-features", "peel-card", "latch-switch", "strike-list"],
  },
  {
    id: "ink",
    title: "Printed matter",
    body: "Two-colour posters, till receipts, film strips and long reads.",
    slugs: ["misprint-hero", "receipt-pricing", "contact-sheet-portfolio", "magazine-spread"],
  },
];
