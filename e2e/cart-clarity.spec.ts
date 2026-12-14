import { expect, test, type Page } from "@playwright/test";

const OPEN = new Date("2026-12-14T18:00:00-05:00");
const CLOSED = new Date("2026-12-13T16:00:00-05:00");
const PIE = "Whole Honey Boy Pie";

async function visit(page: Page, at = OPEN) {
  await page.clock.setFixedTime(at);
  await page.goto("/order");
}

const add = (page: Page) =>
  page.getByRole("main").getByRole("button", { name: `Add ${PIE}` });
const header = (page: Page) => page.getByRole("banner");
const drawer = (page: Page) => page.getByRole("dialog", { name: "Your cart" });
const openCart = (page: Page) =>
  header(page).getByRole("button", { name: /cart/i }).click();

test("explains + once on the menu and leaves it off cart lines", async ({
  page,
}) => {
  await visit(page);
  await expect(
    page.getByText("+ means toppings add to this price"),
  ).toHaveCount(1);
  await expect(page.getByRole("main")).toContainText("$35.00+");
  await add(page).click();
  await openCart(page);
  await expect(drawer(page).locator(".cart-line .numeric").first()).toHaveText(
    "$35.00",
  );
  await expect(drawer(page).locator(".cart-line")).not.toContainText("+$");
  await expect(drawer(page).locator(".cart-line")).not.toContainText("$35.00+");
});

test("closed checkout is faded, focusable, explained and inert", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/api/checkout", (route) => {
    requests += 1;
    return route.abort();
  });
  await visit(page, CLOSED);
  await add(page).click();
  await openCart(page);
  const checkout = drawer(page).getByRole("button", { name: "Checkout" });
  await expect(checkout).toHaveAttribute("aria-disabled", "true");
  await expect(checkout).not.toHaveAttribute("disabled");
  await expect(checkout).toHaveCSS("text-decoration-line", "none");
  await expect(checkout).toHaveCSS("opacity", "0.55");
  await expect(checkout).toHaveAccessibleDescription(/Opens Mon 5:00\sPM/);

  const reason = drawer(page).locator(".drawer-summary .hours-status");
  expect((await reason.boundingBox())!.y).toBeGreaterThan(
    (await checkout.boundingBox())!.y,
  );
  await checkout.focus();
  await expect(checkout).toBeFocused();
  await page.keyboard.press("Enter");
  await checkout.click({ force: true });
  expect(requests).toBe(0);
});

test("ADD confirms for about a second without moving anything", async ({
  page,
}) => {
  await page.clock.install({ time: OPEN });
  await page.goto("/order");
  const button = page
    .getByRole("main")
    .locator("#whole-pies .cart-add")
    .first();
  const before = await button.boundingBox();
  await page.clock.pauseAt(new Date(OPEN.getTime() + 60_000));
  await button.click();
  await expect(button).toHaveAccessibleName(`Added ${PIE}`);
  await expect(
    page.getByRole("main").getByText(`${PIE} added to cart`),
  ).toHaveAttribute("aria-live", "polite");
  const during = await button.boundingBox();
  expect([during!.width, during!.height]).toEqual([
    before!.width,
    before!.height,
  ]);
  await page.clock.runFor(900);
  await expect(button).toHaveAccessibleName(`Added ${PIE}`);
  await page.clock.runFor(200);
  await expect(button).toHaveAccessibleName(`Add ${PIE}`);
});

for (const [count, shown] of [
  [1, "1"],
  [9, "9"],
  [12, "9+"],
] as const) {
  for (const [place, width] of [
    ["header", 1440],
    ["bar", 390],
  ] as const) {
    test(`${place} badge stays a centred circle at ${count}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript(
        (qty) =>
          localStorage.setItem(
            "honeyboy.cart",
            JSON.stringify({ "garlic-knots": qty }),
          ),
        count,
      );
      await visit(page);
      const scope =
        place === "header"
          ? header(page)
          : page.getByRole("navigation", { name: "Mobile shortcuts" });
      const badge = scope.locator(".count");
      await expect(badge).toContainText(shown);
      const { size, offset } = await badge.evaluate((node) => {
        // The visible digits: the first child that is not for screen readers.
        const text = [...node.childNodes].find(
          (child) => !(child as Element).classList?.contains("sr-only"),
        )!;
        const range = document.createRange();
        range.selectNodeContents(text);
        const inner = range.getBoundingClientRect();
        const box = node.getBoundingClientRect();
        return {
          size: [box.width, box.height],
          offset: [
            inner.x + inner.width / 2 - (box.x + box.width / 2),
            inner.y + inner.height / 2 - (box.y + box.height / 2),
          ],
        };
      });
      expect(size).toEqual([24, 24]);
      for (const delta of offset) expect(Math.abs(delta)).toBeLessThan(1.5);
    });
  }
}
