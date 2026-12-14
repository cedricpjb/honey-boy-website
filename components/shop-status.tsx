"use client";

import { useId, type ReactNode } from "react";
import { currentStatus } from "@/lib/hours";
import { HoursStatus } from "./hours-status";
import { useNow } from "./use-now";

/** Hours status, plus why ordering is unavailable. */
export function ShopStatus({
  ordering,
  children,
}: {
  ordering: boolean;
  children?: (canOrder: boolean, describedBy?: string) => ReactNode;
}) {
  const hoursId = useId();
  const pausedId = useId();
  const now = useNow();
  const isOpen = now && currentStatus(now).isOpen;
  const reason = !ordering ? pausedId : isOpen === false ? hoursId : undefined;

  return (
    <>
      <HoursStatus id={hoursId} />
      {!ordering && (
        <p id={pausedId} className="closed-note">
          Online ordering is paused. Please order at the counter.
        </p>
      )}
      {children?.(Boolean(now) && !reason, reason)}
    </>
  );
}
