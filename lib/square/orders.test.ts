import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { changeStatus, recordOrder } from "./orders";

vi.mock("server-only", () => ({}));

it("requires RLS, no client policies and revoked public grants", () => {
  const sql = readFileSync(
    "supabase/migrations/20261213235000_sandbox_orders.sql",
    "utf8",
  );
  expect(sql).toMatch(/alter table public\.orders enable row level security;/i);
  expect(sql).not.toMatch(/disable row level security|create policy/i);
  expect(sql).toMatch(
    /revoke all on public\.orders from public, anon, authenticated;/i,
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("drops extra URL paths, ignores repeat inserts and guards status transitions", async () => {
  vi.stubEnv("SUPABASE_URL", "https://demo.supabase.co/dashboard/project");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", crypto.randomUUID());
  const requests: Request[] = [];
  vi.stubGlobal("fetch", async (input: RequestInfo, init?: RequestInit) => {
    requests.push(new Request(input, init));
    return new Response(null, { status: 204 });
  });
  await recordOrder({
    square_order_id: "order",
    payment_link_id: "link",
    checkout_id: crypto.randomUUID(),
    line_summary: [{ itemId: "house-ranch", qty: 1 }],
    pickup_at: new Date().toISOString(),
  });
  expect(new URL(requests[0].url).pathname).toBe("/rest/v1/orders");
  expect(requests[0].headers.get("prefer")).toContain(
    "resolution=ignore-duplicates",
  );
  await changeStatus("order", "OPEN");
  await changeStatus("order", "FAILED");
  await changeStatus("order", "PAID");
  for (const req of requests.slice(1)) {
    const params = new URL(req.url).searchParams;
    expect(params.get("square_order_id")).toBe("eq.order");
    expect(params.get("status")).toContain("PENDING");
    expect(params.get("status")).not.toMatch(/PAID|CANCELED|COMPLETED/);
  }
  await changeStatus("order", "COMPLETED");
  expect(new URL(requests[4].url).searchParams.get("status")).toBe("in.(PAID)");
});
