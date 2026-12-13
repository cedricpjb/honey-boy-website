import { loadHours } from "./content";
import type { Status } from "./hours";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const { timeZone, confirm } = loadHours();
const shopTime = new Intl.DateTimeFormat("en-US", {
  timeZone,
  weekday: "long",
  hour: "numeric",
  minute: "2-digit",
});

export function formatPrice(price: number | null, priceFrom = false) {
  if (price === null) return "Sold out";
  return usd.format(price) + (priceFrom ? "+" : "");
}

export function formatStatus({ isOpen, nextChange }: Status) {
  const state =
    (confirm ? "Estimated hours · " : "") + (isOpen ? "Open" : "Closed");
  if (!nextChange) return state;
  return `${state} · ${isOpen ? "Closes" : "Opens"} ${shopTime.format(nextChange)}`;
}
