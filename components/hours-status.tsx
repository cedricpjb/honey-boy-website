"use client";

import { loadBusiness } from "@/lib/content";
import { formatStatus } from "@/lib/format";
import { currentStatus } from "@/lib/hours";
import { StatusPill } from "./ui";
import { useNow } from "./use-now";

const { phone, phoneDisplay } = loadBusiness();

/** The single source of the open/closed wording, with a way to call.
 * Blank until the browser knows the time, so a stale build never states it.
 * Pass `call={false}` where the phone number already sits next to it. */
export function HoursStatus({
  id,
  short = false,
  call = true,
}: {
  id?: string;
  short?: boolean;
  call?: boolean;
}) {
  const now = useNow();
  const status = now && currentStatus(now);
  const pill = (
    <StatusPill
      status={status ? (status.isOpen ? "open" : "closed") : "loading"}
    >
      <span id={id} data-hours-status={short ? "short" : "full"}>
        {status ? formatStatus(status, short) : "\u00a0"}
      </span>
    </StatusPill>
  );

  if (short)
    return (
      <a className="hours-short" href={`tel:${phone}`}>
        {pill}
        <small>Tap to call</small>
      </a>
    );
  return (
    <div className="hours-status">
      {pill}
      {call && <a href={`tel:${phone}`}>Call {phoneDisplay}</a>}
    </div>
  );
}
