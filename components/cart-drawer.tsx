"use client";

import { count } from "@/lib/analytics";
import { DeliveryLink } from "./delivery-link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { available, cartLines, cartSubtotal } from "@/lib/cart";
import { checkoutAttempt } from "@/lib/checkout-attempt";
import { loadBusiness, loadMenu } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { AddToCart, useCart } from "./cart";
import { ShopStatus } from "./shop-status";
import { trapFocus } from "./trap-focus";
import { Pill, PillLink, Stepper } from "./ui";

const business = loadBusiness();
const { addOns, pickupEstimateMinutes } = business.ordering;
const items = loadMenu().categories.flatMap((category) => category.items);
const find = (id: string) => items.find((item) => item.id === id);
const dips = addOns.flatMap((id) => find(id) ?? []);

export function CartDrawer() {
  const { cart, dispatch, ordering, open, setOpen } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const lines = cartLines(cart);

  useEffect(() => {
    if (!open) return dialog.current?.close();
    dialog.current?.showModal();
    // The focusable heading would otherwise take the first focus.
    closer.current?.focus();
  }, [open]);
  useEffect(() => setOpen(false), [path, setOpen]);

  return (
    <dialog
      ref={dialog}
      id="cart-drawer"
      aria-labelledby="cart-title"
      onKeyDown={trapFocus}
      onClose={() => setOpen(false)}
      // Only the backdrop reports the dialog itself as the target.
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div className="drawer">
        <div className="drawer-head">
          <h2 id="cart-title" ref={title} tabIndex={-1}>
            Your cart
          </h2>
          <button
            ref={closer}
            type="button"
            className="menu-button close"
            aria-label="Close cart"
            onClick={() => setOpen(false)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        {!lines.length ? (
          <div className="drawer-body drawer-empty">
            <p>Your cart is empty. Add a pie to get going.</p>
            {path === "/order" ? (
              <Pill onClick={() => setOpen(false)}>See the menu</Pill>
            ) : (
              <PillLink href="/order">See the menu</PillLink>
            )}
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <ul>
                {lines.map(({ itemId, qty }) => {
                  const item = find(itemId)!;
                  return (
                    <li key={itemId} className="cart-line">
                      <span>
                        <strong>{item.name}</strong>
                        <span className="numeric">
                          {formatPrice(cartSubtotal({ [itemId]: qty }))}
                        </span>
                      </span>
                      <Stepper
                        label={item.name}
                        value={qty}
                        onChange={(value) => {
                          // The row is about to go, so keep focus in the drawer.
                          if (!value) title.current?.focus();
                          dispatch({ type: "setQty", itemId, qty: value });
                        }}
                      />
                    </li>
                  );
                })}
              </ul>
              {ordering && dips.length > 0 && (
                <section className="dips" aria-labelledby="dips-title">
                  <h3 id="dips-title">Dip it?</h3>
                  <ul>
                    {dips.map((dip) => (
                      <li key={dip.id}>
                        <span>
                          <strong>{dip.name}</strong>
                          {dip.price !== null && (
                            <span className="numeric">
                              {formatPrice(dip.price)}
                            </span>
                          )}
                        </span>
                        {available(dip) ? (
                          <AddToCart
                            type="addOn"
                            lines={[{ itemId: dip.id, qty: 1 }]}
                            name={dip.name}
                          />
                        ) : (
                          <strong>
                            {dip.price === null
                              ? "Ask at the counter"
                              : "Sold out"}
                          </strong>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
            <Summary
              key={JSON.stringify(lines)}
              subtotal={cartSubtotal(cart)}
            />
          </>
        )}
        <p className="delivery">
          Want delivery?{" "}
          <DeliveryLink href={business.links.doordash}>
            We’re on DoorDash
          </DeliveryLink>
        </p>
      </div>
    </dialog>
  );
}

function Summary({ subtotal }: { subtotal: number }) {
  const { ordering, cart, open } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!open) return;
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => {
      pending.current?.abort();
      window.removeEventListener("pageshow", reset);
    };
  }, [open]);

  async function checkout() {
    count("checkout_started");
    setBusy(true);
    setError("");
    const controller = new AbortController();
    pending.current = controller;
    try {
      const response = await fetch("/api/checkout", {
        signal: controller.signal,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": checkoutAttempt(cart),
        },
        body: JSON.stringify({ lines: cartLines(cart) }),
      });
      const result = await response.json();
      if (controller.signal.aborted) {
        setBusy(false);
        return;
      }
      if (response.ok && typeof result.url === "string") {
        window.location.assign(result.url);
        return;
      } else {
        setError(result.error ?? "Please try again.");
      }
    } catch {
      if (!controller.signal.aborted)
        setError(
          "Couldn’t reach checkout. Check your connection and try again.",
        );
    }
    setBusy(false);
  }

  return (
    <div className="drawer-summary">
      <p className="subtotal" aria-live="polite" aria-atomic="true">
        <span>Subtotal</span>
        <strong className="numeric">{formatPrice(subtotal)}</strong>
        <small>estimated, final total at checkout</small>
      </p>
      <p>Pickup in about {pickupEstimateMinutes} minutes (estimate)</p>
      <ShopStatus ordering={ordering}>
        {(canOrder, describedBy) => (
          <Pill
            className="checkout"
            // Not `disabled`: it stays focusable, so the reason can be heard.
            aria-disabled={!canOrder || busy}
            aria-describedby={describedBy}
            onClick={canOrder && !busy ? checkout : undefined}
          >
            {busy ? "Opening Square…" : "Checkout"}
          </Pill>
        )}
      </ShopStatus>
      <p role="status" className="checkout-note">
        {error || "Square sandbox · No real charges or pickup"}
      </p>
    </div>
  );
}
