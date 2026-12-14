"use client";

import { useEffect } from "react";
import { useCart } from "@/components/cart";
import { consumeCheckout } from "@/lib/checkout-attempt";

export function ClearCart({ id }: { id: string }) {
  const { ready, cart, dispatch } = useCart();
  useEffect(() => {
    if (ready && consumeCheckout(id, cart)) dispatch({ type: "clear" });
  }, [ready, cart, dispatch, id]);
  return null;
}
