import { z } from "zod";
import type { Cart } from "./cart";

const storageKey = "honeyboy.checkout";
type Attempt = { id: string; cart: string };
let memory: Attempt | undefined;

function previous(): Attempt | undefined {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? "null") ?? memory;
  } catch {
    return memory;
  }
}

export function checkoutAttempt(cart: Cart) {
  const saved = previous();
  const snapshot = JSON.stringify(cart);
  if (saved?.cart === snapshot && z.uuidv4().safeParse(saved.id).success)
    return saved.id;
  memory = { id: crypto.randomUUID(), cart: snapshot };
  try {
    localStorage.setItem(storageKey, JSON.stringify(memory));
  } catch {
    // Without storage the same visit can still retry safely.
  }
  return memory.id;
}

export function consumeCheckout(id: string, cart: Cart) {
  const saved = previous();
  if (saved?.id !== id) return false;
  memory = undefined;
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // Storage is optional.
  }
  return saved.cart === JSON.stringify(cart);
}
