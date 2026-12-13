"use client";

import { useState } from "react";
import { recommend } from "@/lib/squad";
import { loadMenu } from "@/lib/content";
import { Stepper } from "../ui";
import { AddToCart } from "../cart";

const items = loadMenu().categories.flatMap((category) => category.items);

export function Builder({ enabled }: { enabled: boolean }) {
  const [people, setPeople] = useState(8);
  const { lines, math } = recommend(people);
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
        lines.length > 0 && <AddToCart key={people} lines={lines} />
      ) : (
        <strong>Online ordering is paused.</strong>
      )}
    </div>
  );
}
