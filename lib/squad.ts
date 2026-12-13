import { available, type CartLine } from "./cart";
import { loadMenu, loadSquad, ranchRule } from "./content";

const squad = loadSquad();
const defaultMenu = loadMenu();
const peoplePerRanch = Number(squad.rules.match(ranchRule)?.[1]);

export function recommend(
  headcount: number,
  slicesPerPerson = squad.slicesPerPersonDefault,
  menu = defaultMenu,
): { lines: CartLine[]; math: string } {
  const slices = headcount * slicesPerPerson;
  if (
    ![headcount, slicesPerPerson, slices].every(
      (n) => Number.isSafeInteger(n) && n > 0,
    )
  ) {
    throw new RangeError(
      "Headcount and slices per person must be positive whole numbers",
    );
  }

  const pies = Math.ceil(slices / squad.slicesPerWholePie);
  const items = menu.categories
    .flatMap((category) => category.items)
    .filter(available);
  const double = items.find(({ id }) => id === "daily-double");
  const ranch = items.find(({ id }) => id === "house-ranch");
  const singles =
    menu.categories
      .find(({ id }) => id === "whole-pies")
      ?.items.filter(available) ?? [];
  const lines: CartLine[] = [];
  const people = headcount === 1 ? "person" : "people";
  const math = [
    `${headcount} ${people} × ${slicesPerPerson} each = ${slices} ${slices === 1 ? "slice" : "slices"}.`,
    `At an estimated ${squad.slicesPerWholePie} slices per pie, that's ${pies} ${pies === 1 ? "pie" : "pies"}.`,
  ];

  if (double && (pies % 2 === 0 || !singles.length)) {
    const qty = Math.ceil(pies / 2);
    lines.push({ itemId: double.id, qty });
    math.push(`${qty} × ${double.name} covers ${qty * 2} pies.`);
  } else if (singles.length) {
    // Split single pies evenly, using menu order to break ties.
    singles.forEach(({ id }, i) => {
      const qty =
        Math.floor(pies / singles.length) + Number(i < pies % singles.length);
      if (qty) lines.push({ itemId: id, qty });
    });
  } else {
    math.push("No whole pies are available right now.");
    return { lines, math: math.join(" ") };
  }

  if (ranch) {
    const qty = Math.ceil(headcount / peoplePerRanch);
    lines.push({ itemId: ranch.id, qty });
    math.push(`Add ${qty} extra ranch (1 per ${peoplePerRanch} people).`);
  }
  return { lines, math: math.join(" ") };
}
