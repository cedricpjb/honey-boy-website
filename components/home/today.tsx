"use client";

import { formatStatus, formatTime } from "@/lib/format";
import { currentStatus, todayShifts } from "@/lib/hours";
import { loadHours } from "@/lib/content";
import { useNow } from "../use-now";

// Unconfirmed hours are never stated as fact (AGENTS.md).
const unconfirmed = Boolean(loadHours().confirm);

export function Today() {
  const now = useNow();

  if (unconfirmed || !now) return <p>Call to confirm today’s hours</p>;
  const shifts = todayShifts(now);
  return (
    <div>
      <p>{formatStatus(currentStatus(now))}</p>
      <p className="numeric">
        Today ·{" "}
        {shifts.length
          ? shifts
              .map(
                ({ start, end }) => formatTime(start) + " – " + formatTime(end),
              )
              .join(", ")
          : "Closed"}
      </p>
    </div>
  );
}
