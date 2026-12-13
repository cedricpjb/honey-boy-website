import { loadHours, weekdays, type Hours } from "./content";

const hours = loadHours();
const day = 86_400_000;
const minute = 60_000;
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: hours.timeZone,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
});

// UTC fields here represent local calendar values, independent of the host TZ.
function wallTime(instant: number) {
  const parts = Object.fromEntries(
    clock
      .formatToParts(instant)
      .map(({ type, value }) => [type, Number(value)]),
  );
  return Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
  );
}

function instantAt(date: number, time: string) {
  const [hour, minutes] = time.split(":").map(Number);
  const target = date + (hour * 60 + minutes) * minute;
  // UTC midnight is the previous evening in New York. Starting with that
  // offset picks the first occurrence of a repeated fall-back time.
  const guess = target + (date - wallTime(date));
  const correction = target - wallTime(guess);
  if (!correction) return guess;
  let corrected = guess + correction;
  // A nonexistent spring-forward boundary takes effect at the clock jump.
  while (wallTime(corrected) < target) corrected += minute;
  return corrected;
}

export type Status = { isOpen: boolean; nextChange: Date | null };

/** Local calendar day, including the tail of a shift that began yesterday. */
export function todayShifts(at = new Date(), schedule: Hours = hours) {
  const today = Math.floor(wallTime(at.getTime()) / day) * day;
  function shifts(date: number) {
    const local = new Date(date);
    const key = local.toISOString().slice(0, 10);
    return (
      schedule.exceptions.find((entry) => entry.date === key)?.shifts ??
      schedule.weekly[weekdays[local.getUTCDay()]]
    );
  }
  const overnight = shifts(today - day)
    .filter(({ start, end }) => end < start && end !== "00:00")
    .map(({ end }) => ({ start: "00:00", end }));
  return [...overnight, ...shifts(today)].sort((a, b) =>
    a.start.localeCompare(b.start),
  );
}

/** Shifts include the opening minute and exclude the closing minute.
 * An exception replaces the shifts starting on that local date. */
export function currentStatus(
  at = new Date(),
  schedule: Hours = hours,
): Status {
  const now = at.getTime();
  const today = Math.floor(wallTime(now) / day) * day;
  const exceptions = new Map(
    schedule.exceptions.map(({ date, shifts }) => [Date.parse(date), shifts]),
  );
  // A full regular week after the last exception covers every recurring change.
  const through = Math.max(today, ...exceptions.keys()) + 8 * day;
  let closing: number | undefined;
  for (let date = today - day; date <= through; date += day) {
    const weekday = weekdays[new Date(date).getUTCDay()];
    const shifts = exceptions.get(date) ?? schedule.weekly[weekday];
    for (const { start, end } of shifts
      .slice()
      .sort((a, b) => a.start.localeCompare(b.start))) {
      const open = instantAt(date, start);
      const close = instantAt(end < start ? date + day : date, end);
      if (close <= now || close <= open) continue;
      if (open > (closing ?? now)) {
        return {
          isOpen: closing !== undefined,
          nextChange: new Date(closing ?? open),
        };
      }
      // Adjacent and overlapping shifts do not change the open/closed status.
      closing = Math.max(closing ?? close, close);
    }
    if (closing !== undefined && closing < instantAt(date + day, "00:00")) {
      return { isOpen: true, nextChange: new Date(closing) };
    }
  }
  return { isOpen: closing !== undefined, nextChange: null };
}

export function isOpenAt(at: Date, schedule?: Hours) {
  return currentStatus(at, schedule).isOpen;
}

export function nextChange(at = new Date(), schedule?: Hours) {
  return currentStatus(at, schedule).nextChange;
}
