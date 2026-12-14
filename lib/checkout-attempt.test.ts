import { expect, it } from "vitest";
import { checkoutAttempt, consumeCheckout } from "./checkout-attempt";

it("reuses a key per cart and clears only that checkout once", () => {
  const cart = { "house-ranch": 1 };
  const changed = { "house-ranch": 2 };
  const first = checkoutAttempt(cart);
  expect(checkoutAttempt({ ...cart })).toBe(first);
  const second = checkoutAttempt(changed);
  expect(second).not.toBe(first);
  expect(consumeCheckout(first, changed)).toBe(false);
  expect(consumeCheckout(second, changed)).toBe(true);
  expect(consumeCheckout(second, changed)).toBe(false);
  expect(checkoutAttempt(changed)).not.toBe(second);
  expect(consumeCheckout(checkoutAttempt(changed), cart)).toBe(false);
});
