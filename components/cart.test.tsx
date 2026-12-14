import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { CountBadge } from "./cart";

const render = (count: number) =>
  renderToStaticMarkup(<CountBadge count={count} />);

it.each([1, 9])("shows %i as it is", (count) => {
  expect(render(count)).toBe(String(count));
});

it("shows 9+ above 9 and still tells screen readers the real count", () => {
  expect(render(12)).toBe(
    '<span aria-hidden="true">9+</span><span class="sr-only">12</span>',
  );
});
