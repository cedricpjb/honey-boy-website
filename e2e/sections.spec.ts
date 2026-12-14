import { expect, test, type Page } from "@playwright/test";

const count = (page: Page) => page.getByRole("banner").locator(".count");

test("home sections follow the DESIGN.md order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2 })).toContainText([
    "Signature pies",
    "Feeding the whole floor?",
    "Our story",
    "Find us",
  ]);
  await expect(
    page.getByText("Call to ask about tonight’s slices"),
  ).toBeVisible();
  await expect(
    page.getByText("The Adkins brothers' story goes here, written with them"),
  ).toBeVisible();
});

test("pie and squad buttons fill the cart, which follows to the order page", async ({
  page,
}) => {
  await page.goto("/");
  await expect(count(page)).toHaveText("0 items in cart");
  await page.getByRole("button", { name: "Add Whole Honey Boy" }).click();
  await expect(count(page)).toHaveText("1 item in cart");
  // 8 people × 3 slices = 3 pies, plus 2 ranch.
  await page.getByRole("button", { name: "Add squad order" }).click();
  await expect(count(page)).toHaveText("6 items in cart");
  await page.getByRole("banner").getByRole("link", { name: /order/i }).click();
  await page.getByRole("banner").getByRole("button", { name: /cart/i }).click();
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await expect(
    page.getByRole("group", { name: "Whole Honey Boy" }),
  ).toContainText("2");
});

test("headcount changes the recommendation", async ({ page }) => {
  await page.goto("/");
  const squad = page.locator("#squad");
  await expect(squad).toContainText("8 people × 3 each = 24 slices.");
  await page.getByRole("button", { name: "Increase headcount" }).click();
  await expect(squad).toContainText("9 people × 3 each = 27 slices.");
});

test("unconfirmed hours are not stated as fact, and the map is titled", async ({
  page,
}) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(
    main.locator(".directions").getByText("hours not yet confirmed"),
  ).toBeVisible();
  await expect(main.locator("iframe")).toHaveAttribute("title", /^Map of /);
});

test("the phone order bar shows after the hero and never covers the footer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const bar = page.getByRole("navigation", { name: "Mobile shortcuts" });
  await expect(bar).toBeHidden();
  await page.locator("#squad").scrollIntoViewIfNeeded();
  await expect(bar).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect
    .poll(async () => {
      const [b, f] = await Promise.all([
        bar.boundingBox(),
        page.locator("footer").boundingBox(),
      ]);
      return b!.y + b!.height - f!.y;
    })
    .toBeLessThanOrEqual(1);
});
