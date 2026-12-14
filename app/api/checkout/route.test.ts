import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";
import catalog from "@/content/square-map.sandbox.json";

const { create, record, settings } = vi.hoisted(() => ({
  create: vi.fn(),
  record: vi.fn(),
  settings: { orderingEnabled: true },
}));
vi.mock("@/lib/ordering", () => settings);
vi.mock("@/lib/square/orders", () => ({ recordOrder: record }));
vi.mock("@/lib/square/server", () => ({
  siteOrigin: () => "https://shop.example",
  squareClient: () => ({
    locationId: "counter",
    client: { checkout: { paymentLinks: { create } } },
  }),
}));

const ranch = { itemId: "house-ranch", qty: 1 };
const key = randomUUID();
const link = {
  id: "link",
  orderId: "order",
  url: "https://sandbox.square.link/u/example",
};
function send(
  lines: unknown = [ranch],
  id: string = key,
  ip: string = randomUUID(),
) {
  return POST(
    new Request("https://shop.example/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": id,
        "x-vercel-forwarded-for": ip,
      },
      body: JSON.stringify({ lines, total: 1 }),
    }),
  );
}

beforeEach(() => {
  vi.setSystemTime(new Date("2026-12-14T18:00:00-05:00"));
  create.mockResolvedValue({ paymentLink: link });
});
afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
  settings.orderingEnabled = true;
});

it("ignores price, catalog and personal fields and returns only the hosted URL", async () => {
  const response = await send([
    { ...ranch, price: 0, catalogObjectId: "bad", email: "ignored" },
  ]);
  expect(await response.json()).toEqual({ url: link.url });
  expect(create).toHaveBeenCalledWith({
    idempotencyKey: key,
    order: {
      locationId: "counter",
      referenceId: key,
      lineItems: [{ catalogObjectId: catalog["house-ranch"], quantity: "1" }],
      fulfillments: [
        {
          type: "PICKUP",
          state: "PROPOSED",
          pickupDetails: { scheduleType: "ASAP", prepTimeDuration: "PT30M" },
        },
      ],
    },
    checkoutOptions: {
      redirectUrl: "https://shop.example/order/confirmed?checkout=" + key,
    },
  });
  expect(record).toHaveBeenCalledWith({
    square_order_id: "order",
    payment_link_id: "link",
    checkout_id: key,
    line_summary: [ranch],
    pickup_at: "2026-12-14T23:30:00.000Z",
  });
});

it("retries the same Square request after a mirror failure, even a minute later", async () => {
  record.mockRejectedValueOnce(new Error("unavailable"));
  expect((await send()).status).toBe(502);
  vi.setSystemTime(Date.now() + 60000);
  expect((await send()).status).toBe(200);
  expect(create.mock.calls[0]).toEqual(create.mock.calls[1]);
});

it("rejects closed and paused orders before Square", async () => {
  vi.setSystemTime(new Date("2026-12-13T18:00:00-05:00"));
  const closed = await send();
  expect(closed.status).toBe(409);
  expect((await closed.json()).error).toContain("Opens Monday");
  settings.orderingEnabled = false;
  expect((await send()).status).toBe(503);
  expect(create).not.toHaveBeenCalled();
});

it("rejects empty, oversized, duplicate, invalid, unavailable and unknown lines", async () => {
  for (const lines of [
    [],
    Array(13).fill(ranch),
    [ranch, ranch],
    ...[0, -1, 21, 0.5, "1"].map((qty) => [{ ...ranch, qty }]),
    [{ itemId: "party-pack", qty: 1 }],
    [{ itemId: "constructor", qty: 1 }],
  ]) {
    expect((await send(lines)).status).toBe(400);
  }
  expect((await send([ranch], "bad")).status).toBe(400);
  expect(create).not.toHaveBeenCalled();
});

it("limits one source without blocking another", async () => {
  const ip = randomUUID();
  for (let i = 0; i < 12; i++) await send([], key, ip);
  expect((await send([ranch], key, ip)).status).toBe(429);
  expect((await send()).status).toBe(200);
});

it("never releases an unexpected checkout destination", async () => {
  create.mockResolvedValueOnce({
    paymentLink: { ...link, url: "https://example.org/" },
  });
  expect((await send()).status).toBe(502);
  expect(record).not.toHaveBeenCalled();
});
