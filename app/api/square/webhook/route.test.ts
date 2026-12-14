import { createHmac, randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";
import { changeStatus } from "@/lib/square/orders";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/square/orders", () => ({ changeStatus: vi.fn() }));
const secret = randomUUID();
const url = "https://shop.example/api/square/webhook";
const payment = JSON.stringify({
  type: "payment.updated",
  data: { object: { payment: { order_id: "order", status: "COMPLETED" } } },
});
const signature = (body: string) =>
  createHmac("sha256", secret)
    .update(url + body)
    .digest("base64");
function send(body: string, header?: string) {
  return POST(
    new Request(url, {
      method: "POST",
      body,
      headers: header ? { "x-square-hmacsha256-signature": header } : {},
    }),
  );
}
beforeEach(() => {
  vi.stubEnv("SITE_URL", "https://shop.example");
  vi.stubEnv("SQUARE_WEBHOOK_SIGNATURE_KEY", secret);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it("rejects missing signatures, wrong signatures, altered bytes and absent configuration", async () => {
  expect((await send(payment)).status).toBe(403);
  expect((await send(payment, signature("other"))).status).toBe(403);
  expect((await send(payment + " ", signature(payment))).status).toBe(403);
  vi.stubEnv("SQUARE_WEBHOOK_SIGNATURE_KEY", undefined);
  expect((await send(payment, signature(payment))).status).toBe(503);
  expect(changeStatus).not.toHaveBeenCalled();
});

it("accepts signed payments and order events, ignoring unrelated events", async () => {
  expect((await send(payment, signature(payment))).status).toBe(204);
  expect(changeStatus).toHaveBeenCalledWith("order", "PAID");
  const order = JSON.stringify({
    type: "order.updated",
    data: {
      object: { order_updated: { order_id: "order", state: "CANCELED" } },
    },
  });
  expect((await send(order, signature(order))).status).toBe(204);
  expect(changeStatus).toHaveBeenCalledWith("order", "CANCELED");
  const other = JSON.stringify({
    type: "catalog.version.updated",
    data: { object: {} },
  });
  expect((await send(other, signature(other))).status).toBe(204);
  expect(changeStatus).toHaveBeenCalledTimes(2);
});

it("distinguishes malformed input from a retryable database outage", async () => {
  expect((await send("{", signature("{"))).status).toBe(400);
  vi.mocked(changeStatus).mockRejectedValueOnce(new Error("offline"));
  expect((await send(payment, signature(payment))).status).toBe(503);
});
