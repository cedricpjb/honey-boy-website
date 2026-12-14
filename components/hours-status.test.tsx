import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { formatStatus } from "@/lib/format";
import { currentStatus } from "@/lib/hours";
import { HoursStatus } from "./hours-status";
import { Today } from "./home/today";
import { ShopStatus } from "./shop-status";
import { useNow } from "./use-now";

vi.mock("./use-now", () => ({ useNow: vi.fn() }));

const OPEN = new Date("2026-12-14T18:00:00-05:00");
const CLOSED = new Date("2026-12-13T16:00:00-05:00");
afterEach(() => vi.mocked(useNow).mockReset());

function strings(html: string) {
  return [...html.matchAll(/data-hours-status="(\w+)">([^<]*)</g)].map(
    ([, form, text]) => `${form}: ${text}`,
  );
}

describe("hours status", () => {
  it("words the open state", () => {
    expect(formatStatus(currentStatus(OPEN), false, false)).toBe(
      "Open · Closes Tue 12:00\u00a0AM",
    );
    expect(formatStatus(currentStatus(OPEN), true, false)).toBe(
      "Open · closes Tue 12\u00a0AM",
    );
  });

  it("words the closed state", () => {
    expect(formatStatus(currentStatus(CLOSED), false, false)).toBe(
      "Closed · Opens Mon 5:00\u00a0PM",
    );
    expect(formatStatus(currentStatus(CLOSED), true, false)).toBe(
      "Closed · opens Mon 5\u00a0PM",
    );
  });

  it("adds the caveat after the state while hours are unconfirmed", () => {
    vi.mocked(useNow).mockReturnValue(CLOSED);
    expect(strings(renderToStaticMarkup(<HoursStatus />))).toEqual([
      "full: Closed · Opens Mon 5:00\u00a0PM · hours not yet confirmed",
    ]);
    expect(strings(renderToStaticMarkup(<HoursStatus short />))).toEqual([
      "short: Closed · opens Mon 5\u00a0PM · unconfirmed",
    ]);
  });

  it("states nothing before the browser knows the time", () => {
    vi.mocked(useNow).mockReturnValue(null);
    expect(strings(renderToStaticMarkup(<HoursStatus />))).toEqual(["full:  "]);
  });

  it.each([OPEN, CLOSED])(
    "never renders two different hour strings at once (%s)",
    (at) => {
      vi.mocked(useNow).mockReturnValue(at);
      const rendered = strings(
        renderToStaticMarkup(
          <>
            <HoursStatus />
            <Today />
            <ShopStatus ordering />
            <ShopStatus ordering={false} />
          </>,
        ),
      );
      expect(rendered).toHaveLength(4);
      expect(new Set(rendered).size).toBe(1);
    },
  );

  it("is the only component that words the hours", () => {
    const files = ["app", "components"].flatMap((root) =>
      readdirSync(root, { recursive: true, encoding: "utf8" })
        .map((file) => join(root, file).replaceAll("\\", "/"))
        .filter((file) => /\.tsx?$/.test(file) && !file.includes(".test.")),
    );
    const matching = (pattern: RegExp) =>
      files.filter((file) => pattern.test(readFileSync(file, "utf8")));
    // The checkout route reuses the same formatter for its closed error.
    expect(matching(/formatStatus/).sort()).toEqual([
      "app/api/checkout/route.ts",
      "components/hours-status.tsx",
    ]);
    expect(
      matching(/call for hours|confirm(?: today.s)? hours|estimated hours/i),
    ).toEqual([]);
  });
});
