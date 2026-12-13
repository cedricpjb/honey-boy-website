"use client";

import { useEffect, useState } from "react";
import { recommend } from "@/lib/squad";
import type { CartLine } from "@/lib/cart";
import { loadMenu, loadSquad } from "@/lib/content";
import { Pill, Stepper } from "../ui";
import { AddToCart, useCart } from "../cart";

const items = loadMenu().categories.flatMap((category) => category.items);

const { slicesPerPersonDefault } = loadSquad();

function AddOrder({ lines }: { lines: CartLine[] }) {
  const { dispatch } = useCart();
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const timeout = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(timeout);
  }, [added]);

  return (
    <Pill
      onClick={() => {
        for (const line of lines) dispatch({ type: "add", ...line });
        setAdded(true);
      }}
    >
      {added ? "Added to cart" : "Add to cart"}
    </Pill>
  );
}

/** The full builder (on /groups) also lets the group change slices each. */
export function Builder({
  enabled,
  full = false,
}: {
  enabled: boolean;
  full?: boolean;
}) {
  const [people, setPeople] = useState(8);
  const [slices, setSlices] = useState(slicesPerPersonDefault);
  const { lines, math } = recommend(people, slices);
  return (
    <div className="builder">
      <div className="builder-controls">
        <strong>How many of you?</strong>
        <Stepper
          value={people}
          min={1}
          label="headcount"
          onChange={setPeople}
        />
      </div>
      {full && (
        <div className="builder-controls">
          <strong>Slices per person</strong>
          <Stepper
            value={slices}
            min={1}
            label="slices per person"
            onChange={setSlices}
          />
        </div>
      )}
      <div aria-live="polite" aria-atomic="true">
        <ul>
          {lines.map(({ itemId, qty }) => (
            <li key={itemId}>
              <span className="numeric">{qty} ×</span>{" "}
              {items.find((item) => item.id === itemId)?.name}
            </li>
          ))}
        </ul>
        <p>{math}</p>
      </div>
      {enabled ? (
        lines.length > 0 &&
        (full ? (
          <AddOrder key={`${people}-${slices}`} lines={lines} />
        ) : (
          <AddToCart key={people} lines={lines} />
        ))
      ) : (
        <strong>Online ordering is paused.</strong>
      )}
    </div>
  );
}
