import type { MetadataRoute } from "next";
import { docs } from "@/lib/docs";
import { items } from "@/lib/registry";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/library", ...items.map((i) => `/library/${i.slug}`), ...docs.map((d) => `/docs/${d.slug}`)].map((path) => ({ url: site.url + path }));
}
