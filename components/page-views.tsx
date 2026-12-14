"use client";

import { publicView } from "@/lib/analytics";
import { Analytics } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";
import { isPublicPage } from "@/lib/public-pages";

export function PageViews() {
  const path = usePathname();
  if (!isPublicPage(path)) return null;
  return (
    <Analytics
      framework="nextjs"
      route={path}
      path={path}
      debug={false}
      beforeSend={(event) => publicView(event, window.location.origin)}
    />
  );
}
