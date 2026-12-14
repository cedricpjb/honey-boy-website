import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { CartLine } from "../cart";

function orders() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = new URL(process.env.SUPABASE_URL ?? "");
  if (
    !key ||
    url.protocol !== "https:" ||
    !url.hostname.endsWith(".supabase.co")
  ) {
    throw new Error("Invalid order store configuration");
  }
  return createClient(url.origin, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }).from("orders");
}

export async function recordOrder(row: {
  square_order_id: string;
  payment_link_id: string;
  checkout_id: string;
  line_summary: CartLine[];
  pickup_at: string;
}) {
  // A retry after a successful payment must never reset the mirror to pending.
  await orders()
    .upsert(row, { onConflict: "square_order_id", ignoreDuplicates: true })
    .throwOnError();
}

export async function findOrder(checkoutId: string) {
  const { data } = await orders()
    .select("square_order_id,status,pickup_at")
    .eq("checkout_id", checkoutId)
    .maybeSingle<{
      square_order_id: string;
      status: string;
      pickup_at: string;
    }>()
    .throwOnError();
  return data;
}

// Compare and set in one statement so late or retried events cannot undo payment.
const previous = {
  OPEN: ["PENDING"],
  FAILED: ["PENDING", "OPEN"],
  PAID: ["PENDING", "OPEN", "FAILED"],
  // An order event alone must not authorize a receipt or clear the cart.
  COMPLETED: ["PAID"],
  CANCELED: ["PENDING", "OPEN", "FAILED", "PAID"],
};
export type Update = keyof typeof previous;

export async function changeStatus(
  orderId: string,
  status: Update,
  pickupAt?: string,
) {
  await orders()
    .update({ status, ...(pickupAt && { pickup_at: pickupAt }) })
    .eq("square_order_id", orderId)
    .in("status", previous[status])
    .throwOnError();
}
