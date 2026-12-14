"use client";

import { count } from "@/lib/analytics";

export function DeliveryLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <a href={href} rel="noreferrer" onClick={() => count("doordash_clicked")}>
      {children}
    </a>
  );
}
