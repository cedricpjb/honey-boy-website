import { expect, it } from "vitest";
import { cartLines, cartReducer, cartSubtotal, restoreCart } from "./cart";
import { loadBusiness, loadMenu } from "./content";

it("combines additions, sets quantities, adds dips and removes without mutating", () => {
  const itemId = "whole-honey-boy";
  const first = cartReducer({}, { type: "add", itemId });
  const more = cartReducer(first, { type: "add", itemId, qty: 2 });
  expect(first[itemId]).toBe(1);
  expect(more[itemId]).toBe(3);
  const less = cartReducer(more, { type: "setQty", itemId, qty: 2 });
  const withDip = cartReducer(less, { type: "addOn", itemId: "house-ranch" });
  expect(cartLines(withDip)).toEqual([
    { itemId, qty: 2 },
    { itemId: "house-ranch", qty: 1 },
  ]);
  expect(cartReducer(withDip, { type: "remove", itemId })).toEqual({
    "house-ranch": 1,
  });
  expect(cartReducer(less, { type: "setQty", itemId, qty: 0 })).toEqual({});
});

it("ignores unknown, sold-out or invalid additions", () => {
  const itemId = "whole-honey-boy";
  for (const qty of [NaN, -1, 0, 0.5, Infinity]) {
    expect(cartReducer({}, { type: "add", itemId, qty })).toEqual({});
  }
  expect(cartReducer({}, { type: "addOn", itemId })).toEqual({});
  expect(cartReducer({}, { type: "add", itemId: "missing" })).toEqual({});
  expect(cartReducer({}, { type: "add", itemId: "party-pack" })).toEqual({});
  expect(
    cartReducer(
      { [itemId]: 1 },
      { type: "add", itemId, qty: Number.MAX_SAFE_INTEGER },
    ),
  ).toEqual({ [itemId]: 1 });
});

it("merges configured add-ons by ID and allows removing a dip that sells out", () => {
  const menu = loadMenu();
  for (const itemId of loadBusiness().ordering.addOns) {
    const action = { type: "addOn", itemId } as const;
    const cart = cartReducer({ [itemId]: 1 }, action, menu);
    expect(cartLines(cart)).toEqual([{ itemId, qty: 2 }]);
    const dip = menu.categories
      .flatMap(({ items }) => items)
      .find(({ id }) => id === itemId)!;
    dip.soldOut = true;
    expect(cartReducer(cart, action, menu)).toBe(cart);
    expect(cartReducer(cart, { type: "remove", itemId }, menu)).toEqual({});
  }
});

it("restores only what can still be ordered from saved data", () => {
  const menu = loadMenu();
  const saved = {
    "whole-honey-boy": 2,
    "house-ranch": 1,
    "garlic-knots": -3,
    "party-pack": 1,
    missing: 4,
    "daily-double": "2",
  };
  expect(restoreCart(saved, menu)).toEqual({
    "whole-honey-boy": 2,
    "house-ranch": 1,
  });
  for (const junk of [null, 5, "cart", [1, 2], undefined]) {
    expect(restoreCart(junk, menu)).toEqual({});
  }
  menu.categories
    .flatMap(({ items }) => items)
    .find(({ id }) => id === "whole-honey-boy")!.soldOut = true;
  expect(restoreCart(saved, menu)).toEqual({ "house-ranch": 1 });
});

it("adds up the estimated subtotal in whole cents", () => {
  expect(cartSubtotal({})).toBe(0);
  expect(cartSubtotal({ "garlic-knots": 3, "house-ranch": 2 })).toBe(25.25);
});
