import { loadBusiness, loadMenu, type Menu, type MenuItem } from "./content";

export type Cart = Readonly<Record<string, number>>;
export type CartLine = { itemId: string; qty: number };
export type CartAction =
  | { type: "add" | "addOn"; itemId: string; qty?: number }
  | { type: "remove"; itemId: string }
  | { type: "setQty"; itemId: string; qty: number };

const menu = loadMenu();
const addOns = loadBusiness().ordering.addOns;

export function available(item: MenuItem) {
  return !item.soldOut && item.price !== null;
}

export function cartReducer(
  cart: Cart,
  action: CartAction,
  catalog: Menu = menu,
): Cart {
  const { itemId } = action;
  const current = Object.hasOwn(cart, itemId) ? cart[itemId] : 0;
  if (
    action.type === "remove" ||
    (action.type === "setQty" && action.qty === 0)
  ) {
    if (!current) return cart;
    const next = { ...cart };
    delete next[itemId];
    return next;
  }

  if (action.type === "addOn" && !addOns.includes(itemId)) return cart;
  if (
    !catalog.categories.some((c) =>
      c.items.some((i) => i.id === itemId && available(i)),
    )
  )
    return cart;

  const qty = action.qty ?? 1;
  if (!Number.isSafeInteger(qty) || qty < 1) return cart;
  const total = action.type === "setQty" ? qty : current + qty;
  return Number.isSafeInteger(total) ? { ...cart, [itemId]: total } : cart;
}

export function cartLines(cart: Cart): CartLine[] {
  return Object.entries(cart).map(([itemId, qty]) => ({ itemId, qty }));
}

/** Rebuilds a saved cart, dropping anything that can no longer be ordered. */
export function restoreCart(saved: unknown, catalog: Menu = menu): Cart {
  if (!saved || typeof saved !== "object") return {};
  return Object.entries(saved).reduce<Cart>(
    (cart, [itemId, qty]) =>
      cartReducer(cart, { type: "add", itemId, qty: qty as number }, catalog),
    {},
  );
}

/** Display estimate only. Checkout prices every order on the server. */
export function cartSubtotal(cart: Cart, catalog: Menu = menu) {
  const items = catalog.categories.flatMap((category) => category.items);
  const cents = cartLines(cart).reduce((sum, { itemId, qty }) => {
    const price = items.find((item) => item.id === itemId)?.price ?? 0;
    return sum + Math.round(price * 100) * qty;
  }, 0);
  return cents / 100;
}
