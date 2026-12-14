import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";
import { loadHours } from "./content";
import { currentStatus, isOpenAt, nextChange, todayShifts } from "./hours";
import { formatPrice, formatStatus } from "./format";

it.each([
  ["2026-12-07T17:00", "2026-12-08T00:00"],
  ["2026-12-08T17:00", "2026-12-09T00:00"],
  ["2026-12-09T17:00", "2026-12-10T00:00"],
  ["2026-12-10T17:00", "2026-12-11T02:00"],
  ["2026-12-11T16:00", "2026-12-12T00:00"],
  ["2026-12-12T11:00", "2026-12-13T02:00"],
])("opens at %s and closes exactly at %s Eastern", (start, end) => {
  const open = new Date(start + ":00-05:00");
  const close = new Date(end + ":00-05:00");
  const before = new Date(open.getTime() - 1);
  expect(currentStatus(before)).toEqual({ isOpen: false, nextChange: open });
  expect(currentStatus(open)).toEqual({ isOpen: true, nextChange: close });
  expect(isOpenAt(new Date(close.getTime() - 1))).toBe(true);
  expect(isOpenAt(close)).toBe(false);
});

it("carries Saturday into Sunday and then skips to Monday", () => {
  expect(isOpenAt(new Date("2026-12-13T05:00Z"))).toBe(true);
  const sunday = new Date("2026-12-13T07:00Z");
  expect(nextChange(sunday)).toEqual(new Date("2026-12-14T22:00Z"));
  expect(formatStatus(currentStatus(sunday))).toBe(
    "Closed · Opens Mon 5:00\u00a0PM · hours not yet confirmed",
  );
});

it("closes at the spring jump and stays open through both fall 1 AM hours", () => {
  for (const time of [
    "2026-03-08T06:59Z",
    "2026-11-01T05:30Z",
    "2026-11-01T06:30Z",
  ]) {
    const close = new Date(time.slice(0, 10) + "T07:00Z");
    expect(currentStatus(new Date(time))).toEqual({
      isOpen: true,
      nextChange: close,
    });
    expect(isOpenAt(close)).toBe(false);
  }
  expect(nextChange(new Date("2026-03-08T07:00Z"))).toEqual(
    new Date("2026-03-09T21:00Z"),
  );
  expect(nextChange(new Date("2026-11-01T07:00Z"))).toEqual(
    new Date("2026-11-02T22:00Z"),
  );
});

it("keeps New York hours when the host is in Tokyo", () => {
  const output = execFileSync(
    process.execPath,
    [
      "--import",
      "tsx",
      "-e",
      `
    const { currentStatus } = require("./lib/hours.ts");
    const at = new Date("2026-12-11T06:30Z");
    console.log(JSON.stringify([at.getHours(), currentStatus(at)]));
  `,
    ],
    { env: { ...process.env, TZ: "Asia/Tokyo" }, encoding: "utf8" },
  );
  expect(JSON.parse(output)).toEqual([
    15,
    { isOpen: true, nextChange: "2026-12-11T07:00:00.000Z" },
  ]);
});

it("keeps an overnight exception through a date with no new shifts", () => {
  const hours = loadHours();
  hours.exceptions = [
    { date: "2026-12-13", shifts: [{ start: "22:00", end: "01:30" }] },
    { date: "2026-12-14", shifts: [] },
  ];
  const closing = new Date("2026-12-14T01:30-05:00");
  expect(currentStatus(new Date(+closing - 1), hours)).toEqual({
    isOpen: true,
    nextChange: closing,
  });
  expect(nextChange(closing, hours)).toEqual(
    new Date("2026-12-15T17:00-05:00"),
  );
});

it("replaces dated shifts, handles consecutive closures and merges adjoining shifts", () => {
  const hours = loadHours();
  hours.exceptions = [
    { date: "2026-12-14", shifts: [] },
    {
      date: "2026-12-15",
      shifts: [
        { start: "11:00", end: "12:00" },
        { start: "12:00", end: "13:00" },
      ],
    },
  ];
  expect(nextChange(new Date("2026-12-13T12:00Z"), hours)).toEqual(
    new Date("2026-12-15T16:00Z"),
  );
  expect(nextChange(new Date("2026-12-15T16:30Z"), hours)).toEqual(
    new Date("2026-12-15T18:00Z"),
  );
});

it("lists today's Eastern shifts including carryover and dated exceptions", () => {
  const sunday = new Date("2026-12-13T05:05Z");
  const hours = loadHours();
  expect(todayShifts(sunday, hours)).toEqual([
    { start: "00:00", end: "02:00" },
  ]);
  hours.exceptions = [
    { date: "2026-12-12", shifts: [{ start: "18:00", end: "00:00" }] },
    { date: "2026-12-13", shifts: [{ start: "12:00", end: "15:00" }] },
  ];
  expect(todayShifts(sunday, hours)).toEqual([
    { start: "12:00", end: "15:00" },
  ]);
  expect(todayShifts(new Date("2026-12-13T04:59Z"), hours)).toEqual(
    hours.exceptions[0].shifts,
  );
});

it("returns no opening when the entire schedule is empty", () => {
  const hours = loadHours();
  Object.values(hours.weekly).forEach((shifts) => (shifts.length = 0));
  expect(nextChange(new Date("2026-12-13T12:00Z"), hours)).toBeNull();
});

it("formats USD, starting prices, and sold-out items", () => {
  expect(formatPrice(7.75)).toBe("$7.75");
  expect(formatPrice(35, true)).toBe("$35.00+");
  expect(formatPrice(null)).toBe("Sold out");
});
