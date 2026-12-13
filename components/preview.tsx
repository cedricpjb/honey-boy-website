import type { ReactNode } from "react";
import business from "@/content/business.json";
import { PillLink } from "./ui";

// Small destinations for the navigation until the full pages land.
export function Preview({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main data-hero id="main" tabIndex={-1} className="preview wrap">
      <h1>{title}</h1>
      {children}
      <PillLink href={`tel:${business.phone}`}>
        Call {business.phoneDisplay}
      </PillLink>
    </main>
  );
}
