import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { MenuRow } from "./ui";

const action = <button>Add</button>;
const render = (price: number | null, soldOut?: boolean) =>
  renderToStaticMarkup(
    <MenuRow item={{ name: "Pie", price, soldOut }} action={action} />,
  );

it("offers ADD only for an item that can be ordered", () => {
  expect(render(33)).toContain("<button>Add</button>");
});

it("shows a sold-out item with its price and no ADD", () => {
  const row = render(33, true);
  expect(row).toContain("Sold out");
  expect(row).toContain("$33.00");
  expect(row).not.toContain("<button");
});

it("sends an unpriced item to the counter", () => {
  const row = render(null, true);
  expect(row).toContain("Ask at the counter");
  expect(row).not.toContain("Sold out");
  expect(row).not.toContain("<button");
});

it("shows a photo only for an item that has one", () => {
  expect(render(33)).not.toContain("<img");
  const row = renderToStaticMarkup(
    <MenuRow
      item={{
        name: "Pie",
        price: 33,
        photo: { path: "/photos/menu/pie.jpg", alt: "A pie" },
      }}
    />,
  );
  expect(row).toContain('alt="A pie"');
});
