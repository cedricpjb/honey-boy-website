import type { MetadataRoute } from "next";
import { publicPages } from "../lib/public-pages";
import { origin } from "../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((path) => ({ url: new URL(path, origin).href }));
}
