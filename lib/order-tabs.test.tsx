import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { SlicesNote } from "@/components/slices-note";
import { loadMenu } from "./content";
import { orderTabs } from "./order-tabs";

/** The real menu with every slice unavailable, or with the first one priced. */
function menuWith(onePriced: boolean) {
  const menu = structuredClone(loadMenu());
  const slices = menu.categories.find((c) => c.id === "slices")!.items;
  for (const item of slices)
    Object.assign(item, { price: null, soldOut: true });
  // A made-up price for the test only.
  if (onePriced) Object.assign(slices[0], { price: 1, soldOut: false });
  return menu;
}
const ids = (onePriced: boolean) =>
  orderTabs(menuWith(onePriced)).map((tab) => tab.id);
const note = (onePriced: boolean) =>
  renderToStaticMarkup(<SlicesNote menu={menuWith(onePriced)} />);

it("defaults to whole pies while every slice is unavailable", () => {
  expect(ids(false)).toEqual(["whole-pies", "slices", "party-packs", "sides"]);
});

it("defaults to slices once one slice is priced", () => {
  expect(ids(true)).toEqual(["slices", "whole-pies", "party-packs", "sides"]);
});

it("explains the slices only while they are unavailable", () => {
  expect(note(false)).toContain("cut fresh and they sell out");
  expect(note(false)).toContain('href="tel:');
  expect(note(true)).toBe("");
});
