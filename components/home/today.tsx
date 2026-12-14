"use client";

import { formatTime } from "@/lib/format";
import { todayShifts } from "@/lib/hours";
import { loadHours } from "@/lib/content";
import { HoursStatus } from "../hours-status";
import { useNow } from "../use-now";

// Unconfirmed hours are never stated as fact (AGENTS.md).
const unconfirmed = Boolean(loadHours().confirm);

export function Today() {
  const now = useNow();
  const shifts = !unconfirmed && now ? todayShifts(now) : null;
  return (
    <div>
      <HoursStatus call={false} />
      {shifts && (
        <p className="numeric">
          Today ·{" "}
          {shifts.length
            ? shifts
                .map(
                  ({ start, end }) =>
                    formatTime(start) + " – " + formatTime(end),
                )
                .join(", ")
            : "Closed"}
        </p>
      )}
    </div>
  );
}
