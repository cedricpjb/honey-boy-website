"use client";

import { useEffect, useState } from "react";
import { formatStatus, formatTime } from "@/lib/format";
import { currentStatus, todayShifts } from "@/lib/hours";
import { loadHours } from "@/lib/content";

// Unconfirmed hours are never stated as fact (AGENTS.md).
const unconfirmed = Boolean(loadHours().confirm);

export function Today() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      clearTimeout(timer);
      setNow(new Date());
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
    }
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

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
