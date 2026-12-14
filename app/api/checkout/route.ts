import { z } from "zod";
import { available } from "@/lib/cart";
import { loadBusiness, loadMenu } from "@/lib/content";
import { currentStatus } from "@/lib/hours";
import { formatStatus } from "@/lib/format";
import { orderingEnabled } from "@/lib/ordering";
import { recordOrder } from "@/lib/square/orders";
import { rateLimit } from "@/lib/square/rate-limit";
import { siteOrigin, squareClient } from "@/lib/square/server";
import catalog from "@/content/square-map.sandbox.json";

const allow = rateLimit(12);
const items = loadMenu()
  .categories.flatMap((c) => c.items)
  .filter(available);
const variations = new Map(Object.entries(catalog));
const minutes = loadBusiness().ordering.pickupEstimateMinutes;
const cart = z.object({
  lines: z
    .array(
      z.object({
        itemId: z
          .string()
          .refine((id) => items.some((i) => i.id === id) && variations.has(id)),
        qty: z.int().min(1).max(20),
      }),
    )
    .min(1)
    .max(12)
    .refine(
      (lines) =>
        new Set(lines.map((line) => line.itemId)).size === lines.length,
    ),
});

function reject(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  if (!allow(request))
    return reject(429, "Too many attempts. Try again in a minute.");
  if (!orderingEnabled)
    return reject(
      503,
      "Online ordering is paused. Please order at the counter.",
    );
  const hours = currentStatus();
  if (!hours.isOpen) return reject(409, formatStatus(hours));
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return reject(415, "Expected JSON.");
  const key = z.uuidv4().safeParse(request.headers.get("Idempotency-Key"));
  const parsed = cart.safeParse(await request.json().catch(() => null));
  if (!key.success || !parsed.success)
    return reject(
      400,
      "Check your cart. Choose up to 20 of each available item.",
    );
  const lines = parsed.data.lines.sort((a, b) =>
    a.itemId.localeCompare(b.itemId),
  );
  try {
    const { client, locationId } = squareClient();
    const { paymentLink, relatedResources } =
      await client.checkout.paymentLinks.create({
        idempotencyKey: key.data,
        order: {
          locationId,
          referenceId: key.data,
          lineItems: lines.map(({ itemId, qty }) => ({
            catalogObjectId: variations.get(itemId)!,
            quantity: String(qty),
          })),
          fulfillments: [
            {
              type: "PICKUP",
              state: "PROPOSED",
              pickupDetails: {
                scheduleType: "ASAP",
                prepTimeDuration: `PT${minutes}M`,
              },
            },
          ],
        },
        checkoutOptions: {
          redirectUrl: `${siteOrigin()}/order/confirmed?checkout=${key.data}`,
        },
      });
    const orderId = paymentLink?.orderId;
    const url = paymentLink?.url;
    if (
      !orderId ||
      !paymentLink.id ||
      !url ||
      new URL(url).origin !== "https://sandbox.square.link"
    ) {
      throw new Error("Invalid payment link");
    }
    const order = relatedResources?.orders?.find((o) => o.id === orderId);
    const pickupAt =
      order?.fulfillments?.[0]?.pickupDetails?.pickupAt ??
      new Date(
        Date.parse(paymentLink.createdAt ?? new Date().toISOString()) +
          minutes * 60000,
      ).toISOString();
    await recordOrder({
      square_order_id: orderId,
      payment_link_id: paymentLink.id,
      checkout_id: key.data,
      line_summary: lines,
      pickup_at: pickupAt,
    });
    return Response.json({ url });
  } catch {
    return reject(502, "Checkout is unavailable. Try again or call the shop.");
  }
}
