import { afterEach, expect, it, vi } from "vitest";
import { actions, count, publicView } from "./analytics";
import { monthlyReport } from "./report";
import { POST } from "../app/api/count/route";
import { database } from "./forms/database";

vi.mock("./forms/database", () => ({ database: vi.fn() }));
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function post(data: unknown, site = "same-origin") {
  return POST(
    new Request("https://example.org/api/count", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Sec-Fetch-Site": site },
      body: JSON.stringify(data),
    }),
  );
}

it.each(actions)("counts %s without any client details", async (action) => {
  const send = vi.fn().mockResolvedValue(new Response());
  vi.stubGlobal("window", {
    location: {
      pathname: "/groups",
      search: "?contact=private",
      hash: "#private",
    },
  });
  vi.stubGlobal("fetch", send);
  count(action);
  expect(send).toHaveBeenCalledWith(
    "/api/count",
    expect.objectContaining({
      credentials: "omit",
      referrerPolicy: "no-referrer",
      body: JSON.stringify({ action }),
    }),
  );
  expect((await post({ action })).status).toBe(200);
  expect(database).toHaveBeenCalledWith("rpc/count_action", "POST", {
    action_name: action,
  });
});

it("rejects arbitrary strings, detail fields and cross-site requests before storage", async () => {
  for (const payload of [
    { action: "new" },
    { action: "hero_replay", email: "sample@example.org" },
    { action: "hero_replay", hits: 2 },
    null,
  ]) {
    expect((await post(payload)).status).toBe(400);
  }
  expect((await post({ action: "hero_replay" }, "cross-site")).status).toBe(
    400,
  );
  expect(database).not.toHaveBeenCalled();
});

it("never counts actions from private pages", () => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  for (const pathname of [
    "/admin/requests",
    "/unsubscribe",
    "/order/confirmed",
    "/styleguide",
    "/unknown",
  ]) {
    vi.stubGlobal("window", { location: { pathname } });
    count("doordash_clicked");
  }
  expect(send).not.toHaveBeenCalled();
});

it("reports only the requested month, including December rollover", async () => {
  vi.stubEnv("VERCEL_TOKEN", crypto.randomUUID());
  vi.stubEnv("VERCEL_PROJECT_ID", "example");
  vi.mocked(database).mockImplementation(async () =>
    Response.json({
      actions: { checkout_started: 4 },
      requests: 3,
      signups: 1,
    }),
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: URL) => {
      expect(url.searchParams.get("until")).toBe("2027-01-01");
      return Response.json({
        data: [
          { timestamp: "2026-12-31T00:00:00Z", visitors: 3, pageviews: 7 },
          { timestamp: "2027-01-01T00:00:00Z", visitors: 6, pageviews: 11 },
        ],
      });
    }),
  );
  const result = await monthlyReport("2026-12");
  expect(database).toHaveBeenCalledWith("rpc/monthly_report", "POST", {
    first_day: "2026-12-01",
  });
  expect(result).toContain("Page views: 7");
  expect(result).toContain("Direct checkout starts: 4");
  expect(result).toContain("DoorDash clicks: 0");
  vi.stubEnv("VERCEL_TOKEN", undefined);
  expect(await monthlyReport("2026-12")).toContain("Traffic unavailable");
});
it("rejects invalid report dates before a query", async () => {
  await expect(monthlyReport("2026-13")).rejects.toThrow();
  expect(database).not.toHaveBeenCalled();
});

it("strips fragments and queries and drops nonpublic Vercel events", () => {
  const origin = "https://example.org";
  const page = (path: string) =>
    publicView({ type: "pageview", url: origin + path }, origin);
  expect(page("/groups?private=yes#private")).toEqual({
    type: "pageview",
    url: origin + "/groups",
  });
  expect(page("/unsubscribe#private")).toBeNull();
  expect(page("/order/confirmed?checkout=private")).toBeNull();
  expect(page("/admin/requests")).toBeNull();
  expect(page(".example.org/")).toBeNull();
  expect(publicView({ type: "event", url: origin }, origin)).toBeNull();
});

it("limits bursts before making a database call", async () => {
  vi.useFakeTimers();
  try {
    vi.advanceTimersByTime(61000);
    for (let i = 0; i < 30; i++)
      expect((await post({ action: "hero_replay" })).status).toBe(200);
    expect((await post({ action: "hero_replay" })).status).toBe(429);
    expect(database).toHaveBeenCalledTimes(30);
  } finally {
    vi.useRealTimers();
  }
});
