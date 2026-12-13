import { expect, it } from "vitest";
import { loadMenu, loadSquad } from "./content";
import { recommend } from "./squad";

const menu = loadMenu();
const squad = loadSquad();
const pies = menu.categories.find(({ id }) => id === "whole-pies")!.items;
const pieIds = pies.map(({ id }) => id);

function soldOut(...ids: string[]) {
  const changed = loadMenu();
  for (const item of changed.categories.flatMap(({ items }) => items)) {
    if (ids.includes(item.id)) item.soldOut = true;
  }
  return changed;
}

it.each(Array.from({ length: 60 }, (_, i) => i + 1))(
  "covers %i people with the required pies and extra ranch",
  (people) => {
    const { lines, math } = recommend(people);
    const slices = people * squad.slicesPerPersonDefault;
    const count = Math.ceil(slices / squad.slicesPerWholePie);
    const qty = (id: string) =>
      lines.find((line) => line.itemId === id)?.qty ?? 0;
    expect(qty("daily-double")).toBe(count % 2 === 0 ? count / 2 : 0);
    expect(pieIds.reduce((sum, id) => sum + qty(id), 0)).toBe(
      count % 2 ? count : 0,
    );
    expect(qty("house-ranch")).toBe(Math.ceil(people / 4));
    expect(new Set(lines.map((line) => line.itemId)).size).toBe(lines.length);
    for (const line of lines) {
      expect([...pieIds, "daily-double", "house-ranch"]).toContain(line.itemId);
      expect(Number.isSafeInteger(line.qty) && line.qty > 0).toBe(true);
    }
    expect(math).toContain(
      `× ${squad.slicesPerPersonDefault} each = ${slices} slices`,
    );
    expect(math).toContain(
      `estimated ${squad.slicesPerWholePie} slices per pie`,
    );
    expect(math).toContain(`${count} pie`);
  },
);

it("uses the requested portions and excludes sold-out singles, bundles and dips", () => {
  const adjusted = soldOut("daily-double", "house-ranch", pieIds[0]);
  const { lines, math } = recommend(8, 2, adjusted);
  expect(lines).toEqual(pieIds.slice(1).map((itemId) => ({ itemId, qty: 1 })));
  expect(math).toContain("8 people × 2 each = 16 slices");
  expect(math).not.toMatch(/ranch|Daily Double/);
  expect(recommend(1, 1, adjusted).lines).toEqual([
    { itemId: pieIds[1], qty: 1 },
  ]);
});

it("rounds up to a bundle if no singles are left and never suggests a dip alone", () => {
  const onlyDouble = recommend(1, 3, soldOut(...pieIds));
  expect(onlyDouble.lines[0]).toEqual({ itemId: "daily-double", qty: 1 });
  expect(onlyDouble.math).toContain("covers 2 pies");
  const none = recommend(10, 3, soldOut(...pieIds, "daily-double"));
  expect(none.lines).toEqual([]);
  expect(none.math).toContain("No whole pies");
});

it.each([0, -1, 1.5, Infinity, NaN])(
  "rejects invalid portions or people (%s)",
  (n) => {
    expect(() => recommend(n)).toThrow(RangeError);
    expect(() => recommend(4, n)).toThrow(RangeError);
  },
);
