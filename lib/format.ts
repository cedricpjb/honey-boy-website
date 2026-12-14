import { loadHours } from "./content";
import type { Status } from "./hours";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const { timeZone, confirm } = loadHours();
const shopTime = new Intl.DateTimeFormat("en-US", {
  timeZone,
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

export function formatPrice(price: number | null, priceFrom = false) {
  if (price === null) return "Sold out";
  return usd.format(price) + (priceFrom ? "+" : "");
}

/** The only wording for open/closed. Render it through HoursStatus.
 * `short` is for the phone bottom bar. */
export function formatStatus(
  { isOpen, nextChange }: Status,
  short = false,
  unconfirmed = Boolean(confirm),
) {
  const parts = [isOpen ? "Open" : "Closed"];
  if (nextChange) {
    const time = Object.fromEntries(
      shopTime.formatToParts(nextChange).map((p) => [p.type, p.value]),
    );
    const minutes = short && time.minute === "00" ? "" : `:${time.minute}`;
    const verb = isOpen ? "closes" : "opens";
    parts.push(
      `${short ? verb : verb[0].toUpperCase() + verb.slice(1)} ${time.weekday} ${time.hour}${minutes}\u00a0${time.dayPeriod}`,
    );
  }
  if (unconfirmed)
    parts.push(short ? "unconfirmed" : "hours not yet confirmed");
  return parts.join(" · ");
}

export function formatTime(hhmm: string) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: minutes ? "2-digit" : undefined,
  }).format(Date.UTC(2026, 0, 1, hours, minutes));
}
