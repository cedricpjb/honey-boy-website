import { origin } from "../lib/seo";
import type { MetadataRoute } from "next";
import { isLive } from "../lib/site-mode";

export default function robots(): MetadataRoute.Robots {
  return {
    sitemap: isLive ? new URL("/sitemap.xml", origin).href : undefined,
    rules: isLive
      ? { userAgent: "*", allow: "/" }
      : { userAgent: "*", disallow: "/" },
  };
}
