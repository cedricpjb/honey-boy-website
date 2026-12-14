import { afterEach, expect, it, vi } from "vitest";
import { confirmation } from "./confirmation";

const { findOrder, changeStatus, getOrder, getPayment } = vi.hoisted(() => ({
  findOrder: vi.fn(),
  changeStatus: vi.fn(),
  getOrder: vi.fn(),
  getPayment: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("./orders", () => ({ findOrder, changeStatus }));
vi.mock("./server", () => ({
  squareClient: () => ({
    locationId: "counter",
    client: { orders: { get: getOrder }, payments: { get: getPayment } },
  }),
}));
const id = crypto.randomUUID();
const row = {
  square_order_id: "order",
  status: "OPEN",
  pickup_at: new Date().toISOString(),
};
afterEach(() => vi.resetAllMocks());

it("never confirms an arbitrary redirect or an unpaid order", async () => {
  expect(await confirmation("invalid")).toBeNull();
  expect(findOrder).not.toHaveBeenCalled();
  expect(await confirmation(id)).toBeNull();
  findOrder.mockResolvedValue(row);
  getOrder.mockResolvedValue({
    order: { locationId: "counter", referenceId: id },
  });
  expect(await confirmation(id)).toEqual({ kind: "pending" });
  expect(changeStatus).not.toHaveBeenCalled();
});

it("checks the actual payment if the webhook has not arrived", async () => {
  findOrder.mockResolvedValue(row);
  getOrder.mockResolvedValue({
    order: {
      locationId: "counter",
      referenceId: id,
      tenders: [{ paymentId: "tender" }],
      netAmountDueMoney: { amount: BigInt(0) },
    },
  });
  for (const payment of [
    { orderId: "other", status: "COMPLETED" },
    { orderId: "order", status: "PENDING" },
  ]) {
    getPayment.mockResolvedValueOnce({ payment });
    expect(await confirmation(id)).toEqual({ kind: "pending" });
  }
  expect(changeStatus).not.toHaveBeenCalled();
  getPayment.mockResolvedValueOnce({
    payment: { orderId: "order", status: "COMPLETED" },
  });
  expect(await confirmation(id)).toMatchObject({
    kind: "paid",
    orderId: "order",
  });
  expect(changeStatus).toHaveBeenCalledWith("order", "PAID", row.pickup_at);
});
