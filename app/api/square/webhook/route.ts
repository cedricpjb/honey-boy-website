import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { changeStatus, type Update } from "@/lib/square/orders";
import { rateLimit } from "@/lib/square/rate-limit";
import { siteOrigin } from "@/lib/square/server";

const allow = rateLimit(180);
const envelope = z.object({
  type: z.string(),
  data: z.object({ object: z.unknown() }),
});
const eventId = z.string().min(1).max(192);
const payment = z.object({
  payment: z.object({ order_id: eventId.nullish(), status: z.string() }),
});
const order = z.object({
  order_updated: z.object({ order_id: eventId, state: z.string() }),
});

function statusOfPayment(status: string): Update | undefined {
  if (status === "COMPLETED") return "PAID";
  if (status === "FAILED" || status === "CANCELED") return "FAILED";
}

export async function POST(request: Request) {
  if (!allow(request)) return new Response(null, { status: 429 });
  const key = process.env.SQUARE_WEBHOOK_SIGNATURE_KEY;
  const signature = request.headers.get("x-square-hmacsha256-signature");
  if (!signature) return new Response(null, { status: 403 });
  if (!key) return new Response(null, { status: 503 });

  try {
    const raw = Buffer.from(await request.arrayBuffer());
    const expected = createHmac("sha256", key)
      .update(siteOrigin() + "/api/square/webhook")
      .update(raw)
      .digest("base64");
    const supplied = Buffer.from(signature);
    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, Buffer.from(expected))
    ) {
      return new Response(null, { status: 403 });
    }

    const { type, data } = envelope.parse(JSON.parse(raw.toString("utf8")));
    if (type === "payment.updated" || type === "payment.created") {
      const details = payment.parse(data.object).payment;
      const status = statusOfPayment(details.status);
      if (details.order_id && status)
        await changeStatus(details.order_id, status);
    } else if (type === "order.updated") {
      const { order_id, state } = order.parse(data.object).order_updated;
      if (state === "OPEN" || state === "CANCELED" || state === "COMPLETED") {
        await changeStatus(order_id, state);
      }
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    // Ask Square to retry transient failures. Never log buyer data or signatures.
    const invalid = error instanceof z.ZodError || error instanceof SyntaxError;
    return new Response(null, { status: invalid ? 400 : 503 });
  }
}
