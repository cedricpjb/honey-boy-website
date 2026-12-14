import "server-only";
import { z } from "zod";
import { changeStatus, findOrder } from "./orders";
import { squareClient } from "./server";

// A redirect can precede the webhook. Only Square can confirm settlement.
export async function confirmation(value: unknown) {
  const checkoutId = z.uuidv4().safeParse(value);
  if (!checkoutId.success) return null;
  const row = await findOrder(checkoutId.data);
  if (!row) return null;
  const { square_order_id: orderId, status, pickup_at: pickupAt } = row;
  if (status === "CANCELED") return { kind: "canceled" } as const;
  if (status !== "PAID" && status !== "COMPLETED") {
    const { client, locationId } = squareClient();
    const { order } = await client.orders.get({ orderId });
    if (
      !order ||
      order.locationId !== locationId ||
      order.referenceId !== checkoutId.data
    )
      return null;
    if (order.state === "CANCELED") return { kind: "canceled" } as const;
    const tender = order.tenders?.at(-1);
    const paymentId = tender?.paymentId ?? tender?.id;
    if (!paymentId || order.netAmountDueMoney?.amount !== BigInt(0))
      return { kind: "pending" } as const;
    const { payment } = await client.payments.get({ paymentId });
    if (
      !payment ||
      payment.orderId !== orderId ||
      payment.status !== "COMPLETED"
    )
      return { kind: "pending" } as const;
    const time = order.fulfillments?.[0]?.pickupDetails?.pickupAt ?? pickupAt;
    await changeStatus(orderId, "PAID", time);
    return {
      kind: "paid",
      orderId,
      pickupAt: time,
      checkoutId: checkoutId.data,
    } as const;
  }
  return {
    kind: "paid",
    orderId,
    pickupAt,
    checkoutId: checkoutId.data,
  } as const;
}
