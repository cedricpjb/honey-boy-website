"use client";

import { useId, type ReactNode } from "react";
import { loadHours } from "@/lib/content";
import { formatStatus } from "@/lib/format";
import { currentStatus } from "@/lib/hours";
import { useNow } from "./use-now";

const unconfirmed = Boolean(loadHours().confirm);

/** Says why ordering is unavailable, including the next opening time. */
export function ShopStatus({
  ordering,
  children,
}: {
  ordering: boolean;
  children?: (canOrder: boolean, describedBy?: string) => ReactNode;
}) {
  const id = useId();
  const now = useNow();
  const status = now && currentStatus(now);
  const message = !ordering
    ? "Online ordering is paused. Please order at the counter."
    : status && !status.isOpen
      ? // formatStatus labels unconfirmed hours as estimates.
        formatStatus(status) + (unconfirmed ? ". Call to confirm." : "")
      : null;

  return (
    <>
      {message && (
        <p id={id} className="closed-note">
          {message}
        </p>
      )}
      {children?.(Boolean(status) && !message, message ? id : undefined)}
    </>
  );
}
