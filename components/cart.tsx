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
import { usePathname } from "next/navigation";
import {
  cartLines,
  cartReducer,
  restoreCart,
  type Cart,
  type CartAction,
  type CartLine,
} from "@/lib/cart";
import { Pill, PillLink } from "./ui";

export const CART_KEY = "honeyboy.cart";

type UserAction = CartAction | { type: "clear" };
type StoreAction = UserAction | { type: "restore"; saved: Cart };

// Nothing is written back until storage has been read.
type Store = { cart: Cart; ready: boolean };

function store({ cart, ready }: Store, action: StoreAction): Store {
  if (action.type === "clear") return { cart: {}, ready };
  // Merging keeps anything added before storage was read.
  return action.type === "restore"
    ? { cart: { ...action.saved, ...cart }, ready: true }
    : { cart: cartReducer(cart, action), ready };
}

function parseCart(value: string | null) {
  try {
    return restoreCart(JSON.parse(value ?? "null"));
  } catch {
    return {};
  }
}

const CartContext = createContext<{
  cart: Cart;
  dispatch: Dispatch<UserAction>;
  ready: boolean;
  ordering: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Cart controls need a CartProvider");
  return value;
}

export function CartProvider({
  children,
  ordering,
}: {
  children: ReactNode;
  /** Read on the server, where the pause switch is visible. */
  ordering: boolean;
}) {
  const [{ cart, ready }, dispatch] = useReducer(store, {
    cart: {},
    ready: false,
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(CART_KEY);
    } catch {
      // Storage can be blocked; the cart then lasts for this visit only.
    }
    dispatch({ type: "restore", saved: parseCart(saved) });
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Blocked or full storage must not break ordering.
    }
  }, [cart, ready]);

  return (
    <CartContext value={{ cart, dispatch, ready, ordering, open, setOpen }}>
      {children}
    </CartContext>
  );
}

function useCount() {
  return cartLines(useCart().cart).reduce((sum, line) => sum + line.qty, 0);
}

/** Fixed-size circle: two digits read "9+", screen readers get the real count. */
export function CountBadge({ count }: { count: number }) {
  return count > 9 ? (
    <>
      <span aria-hidden="true">9+</span>
      <span className="sr-only">{count}</span>
    </>
  ) : (
    count
  );
}

export function CartCount() {
  const count = useCount();
  return (
    <span className="count numeric" role="status" aria-atomic="true">
      <CountBadge count={count} />
      <span className="sr-only">
        {count === 1 ? " item" : " items"} in cart
      </span>
    </span>
  );
}

/** Goes to the menu, or opens the cart when the visitor is already there. */
export function CartLink({ place }: { place: "header" | "bar" }) {
  const { setOpen } = useCart();
  const count = useCount();
  const onMenu = usePathname() === "/order";
  // The header owns the announced count, so the bar's copy stays silent.
  const badge =
    place === "header" ? (
      <CartCount />
    ) : (
      count > 0 && (
        <span className="count numeric">
          <CountBadge count={count} />
        </span>
      )
    );

  if (onMenu)
    return (
      <Pill aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Cart {badge}
      </Pill>
    );
  return (
    <PillLink href="/order">
      Order
      {place === "header" && (
        <span className="sr-only md:not-sr-only"> pickup</span>
      )}{" "}
      {badge}
    </PillLink>
  );
}

export function AddToCart({
  lines,
  name,
  type = "add",
  onAdd,
}: {
  lines: CartLine[];
  name?: string;
  onAdd?: () => void;
  type?: "add" | "addOn";
}) {
  const { dispatch } = useCart();
  // Counts taps, so another tap restarts the confirmation.
  const [taps, setTaps] = useState(0);
  const added = taps > 0;
  useEffect(() => {
    if (!taps) return;
    const timeout = setTimeout(() => setTaps(0), 1000);
    return () => clearTimeout(timeout);
  }, [taps]);
  const target = name ? (
    <span className="sr-only"> {name}</span>
  ) : (
    " squad order"
  );

  // The live region sits beside the button: the drawer is modal, so a region
  // outside it would not be announced.
  return (
    <>
      <Pill
        className="cart-add"
        onClick={() => {
          onAdd?.();
          for (const line of lines) dispatch({ type, ...line });
          setTaps((n) => n + 1);
        }}
      >
        {/* Both labels share one cell, so the button never changes size. */}
        <span className="add-label" data-hidden={added || undefined}>
          Add{target}
        </span>
        <span className="add-label" data-hidden={!added || undefined}>
          Added{target}
        </span>
      </Pill>
      <span className="sr-only" aria-live="polite">
        {added ? `${name ?? "Squad order"} added to cart` : ""}
      </span>
    </>
  );
}
