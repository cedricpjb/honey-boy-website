import type { Menu } from "./content";
import { available } from "./cart";

const slices = { id: "slices", label: "Slices", from: ["slices"] };
const wholePies = {
  id: "whole-pies",
  label: "Whole pies",
  from: ["whole-pies"],
};
const rest = [
  { id: "party-packs", label: "Party packs", from: ["party-packs"] },
  { id: "sides", label: "Sides & dips", from: ["sides", "extras"] },
];

export function slicesAvailable(menu: Menu) {
  return menu.categories.some(
    (category) => category.id === "slices" && category.items.some(available),
  );
}

/** The first tab is the default. Lead with slices only when one can be sold. */
export function orderTabs(menu: Menu) {
  return slicesAvailable(menu)
    ? [slices, wholePies, ...rest]
    : [wholePies, slices, ...rest];
}
