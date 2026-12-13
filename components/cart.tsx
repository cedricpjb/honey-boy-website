"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  cartLines,
  cartReducer,
  type Cart,
  type CartAction,
  type CartLine,
} from "@/lib/cart";
import { loadMenu } from "@/lib/content";
import { Pill, Stepper } from "./ui";

const CartContext = createContext<{
  cart: Cart;
  dispatch: Dispatch<CartAction>;
} | null>(null);

function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Cart controls need a CartProvider");
  return value;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(
    (state: Cart, action: CartAction) => cartReducer(state, action),
    {},
  );
  return <CartContext value={{ cart, dispatch }}>{children}</CartContext>;
}

export function CartCount() {
  const { cart } = useCart();
  const count = cartLines(cart).reduce((sum, line) => sum + line.qty, 0);
  return (
    <span className="count numeric" role="status" aria-atomic="true">
      {count}
      <span className="sr-only">
        {count === 1 ? " item" : " items"} in cart
      </span>
    </span>
  );
}

export function AddToCart({
  lines,
  name,
}: {
  lines: CartLine[];
  name?: string;
}) {
  const { dispatch } = useCart();
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const timeout = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(timeout);
  }, [added]);

  return (
    <Pill
      className="cart-add"
      onClick={() => {
        for (const line of lines) dispatch({ type: "add", ...line });
        setAdded(true);
      }}
    >
      {added ? "Added" : "Add"}
      {name ? <span className="sr-only"> {name}</span> : " squad order"}
    </Pill>
  );
}

const items = loadMenu().categories.flatMap((category) => category.items);

export function CartPreview() {
  const { cart, dispatch } = useCart();
  const lines = cartLines(cart);
  if (!lines.length) return null;
  return (
    <section className="w-full max-w-xl">
      <h2 className="text-3xl">Your cart</h2>
      <ul>
        {lines.map(({ itemId, qty }) => {
          const name = items.find((item) => item.id === itemId)!.name;
          return (
            <li key={itemId} className="menu-row justify-between">
              <strong>{name}</strong>
              <Stepper
                label={name}
                value={qty}
                onChange={(value) =>
                  dispatch({ type: "setQty", itemId, qty: value })
                }
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
