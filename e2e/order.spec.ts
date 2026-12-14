import { expect, test, type Page } from "@playwright/test";
import business from "../content/business.json";

// Monday dinner is inside every version of the posted hours; Sunday is closed.
const OPEN = new Date("2026-12-14T18:00:00-05:00");
const CLOSED = new Date("2026-12-13T16:00:00-05:00");

async function visit(page: Page, at = OPEN) {
  await page.clock.setFixedTime(at);
  await page.goto("/order");
}

const add = (page: Page, name: string) =>
  page.getByRole("main").getByRole("button", { name: `Add ${name}` });
const cartButton = (page: Page) =>
  page.getByRole("banner").getByRole("button", { name: /cart/i });
const drawer = (page: Page) => page.getByRole("dialog", { name: "Your cart" });

test("lists the four categories and never sells an unpriced item", async ({
  page,
}) => {
  await visit(page);
  await expect(
    page.getByRole("navigation", { name: "Menu categories" }).getByRole("link"),
  ).toHaveText(["Whole pies", "Slices", "Party packs", "Sides & dips"]);
  await expect(page.getByRole("link", { name: "Whole pies" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  const slices = page.locator("#slices");
  await expect(slices.getByText("Ask at the counter")).toHaveCount(4);
  await expect(slices.getByRole("button")).toHaveCount(0);
  await expect(add(page, "Party Pack")).toHaveCount(0);
  await expect(add(page, "Daily Double")).toBeVisible();
});

test("dips, steppers and the subtotal work, and the cart survives a reload", async ({
  page,
}) => {
  await visit(page);
  await add(page, "Whole Honey Boy Pie").click();
  await cartButton(page).click();
  const cart = drawer(page);
  await cart.getByRole("button", { name: "Add House Made Ranch" }).click();
  await cart
    .getByRole("button", { name: "Increase Whole Honey Boy Pie" })
    .click();
  await expect(cart.locator(".subtotal")).toContainText("$71.00");
  await expect(cart.locator(".subtotal")).toContainText(
    "estimated, final total at checkout",
  );
  await expect(
    cart.getByRole("link", { name: "We’re on DoorDash" }),
  ).toHaveAttribute("href", business.links.doordash);

  await page.reload();
  await expect(page.getByRole("banner").locator(".count")).toHaveText(
    "3 items in cart",
  );
});

test("broken saved data is ignored", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("honeyboy.cart", "{not json"),
  );
  await visit(page);
  await add(page, "Garlic Knots").click();
  await expect(page.getByRole("banner").locator(".count")).toHaveText(
    "1 item in cart",
  );
});

test("a closed shop disables checkout and says when it opens", async ({
  page,
}) => {
  await visit(page, CLOSED);
  await expect(page.getByRole("main")).toContainText("Opens Mon 5:00 PM");
  await add(page, "Garlic Knots").click();
  await cartButton(page).click();
  const checkout = drawer(page).getByRole("button", { name: "Checkout" });
  await expect(checkout).toBeDisabled();
  await expect(checkout).toHaveAccessibleDescription(/Opens Mon 5:00\sPM/);
});

test("checkout sends only cart lines and reuses the attempt on retry", async ({
  page,
}) => {
  const keys: string[] = [];
  await page.route("**/api/checkout", async (route) => {
    const request = route.request();
    expect(request.postDataJSON()).toEqual({
      lines: [{ itemId: "garlic-knots", qty: 1 }],
    });
    keys.push(request.headers()["idempotency-key"]);
    await route.fulfill({ status: 502, json: { error: "Please retry." } });
  });
  await visit(page);
  await add(page, "Garlic Knots").click();
  await cartButton(page).click();
  await drawer(page).getByRole("button", { name: "Checkout" }).click();
  await expect(drawer(page)).toContainText("Please retry.");
  await drawer(page).getByRole("button", { name: "Checkout" }).click();
  await expect.poll(() => keys.length).toBe(2);
  expect(keys[0]).toBeTruthy();
  expect(keys[0]).toBe(keys[1]);
});

test("the drawer works by keyboard alone", async ({ page }) => {
  await visit(page);
  await add(page, "Garlic Knots").focus();
  await page.keyboard.press("Enter");
  await cartButton(page).focus();
  await page.keyboard.press("Enter");
  const cart = drawer(page);
  const close = cart.getByRole("button", { name: "Close cart" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    cart.getByRole("link", { name: "We’re on DoorDash" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  // Decreasing to zero removes the row and keeps focus inside the drawer.
  await cart.getByRole("button", { name: "Decrease Garlic Knots" }).focus();
  await page.keyboard.press("Enter");
  await expect(cart).toContainText("Your cart is empty");
  await expect(cart.getByRole("heading", { name: "Your cart" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(cart).toBeHidden();
  await expect(cartButton(page)).toBeFocused();
});

test("phones get a bottom sheet and a counted cart button in the bar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page);
  await add(page, "Garlic Knots").click();
  const bar = page.getByRole("navigation", { name: "Mobile shortcuts" });
  await bar.getByRole("button", { name: "Cart 1" }).click();
  await expect
    .poll(async () => {
      const box = (await drawer(page).boundingBox())!;
      return [box.x, box.width, Math.round(box.y + box.height)];
    })
    .toEqual([0, 390, 844]);
});
