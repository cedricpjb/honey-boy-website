import type { MetadataRoute } from "next";
import { isLive } from "../lib/site-mode";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: isLive
      ? { userAgent: "*", allow: "/" }
      : { userAgent: "*", disallow: "/" },
  };
}
