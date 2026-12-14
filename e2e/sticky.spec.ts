import { expect, test } from "@playwright/test";

const CLOSED = new Date("2026-12-13T16:00:00-05:00");

for (const { width, height } of [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 600 },
]) {
  test(`bottom bar leaves the last ADD clear at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.clock.setFixedTime(CLOSED);
    // Two digits in the badge is the widest the bar gets.
    await page.addInitScript(() =>
      localStorage.setItem(
        "honeyboy.cart",
        JSON.stringify({ "garlic-knots": 12 }),
      ),
    );
    await page.goto("/order");
    await page.evaluate(() => document.fonts.ready);
    const bar = page.getByRole("navigation", { name: "Mobile shortcuts" });
    await expect(bar).toContainText("unconfirmed");
    // The bar is exactly the height the page reserves for it.
    expect((await bar.boundingBox())!.height).toBe(76);

    // The bottom of the menu, while the bar is still stuck over the page.
    await page
      .getByRole("main")
      .evaluate((main) =>
        window.scrollTo(
          0,
          main.getBoundingClientRect().bottom + scrollY - innerHeight,
        ),
      );
    const add = page.getByRole("main").locator(".cart-add").last();
    await expect(add).toBeInViewport({ ratio: 1 });
    const addBox = (await add.boundingBox())!;
    expect(addBox.y + addBox.height).toBeLessThanOrEqual(
      (await bar.boundingBox())!.y,
    );
    // A real pointer click: it fails if anything covers the button.
    await add.click({ trial: true });
    await add.click();
    await expect(add).toHaveAccessibleName(/^Added /);
  });
}

test("in-page anchors land just below the header", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, id] of [
    ["/groups", "request"],
    ["/find-us", "map-heading"],
    ["/story", "timeline-heading"],
  ]) {
    await page.goto(`${path}#${id}`);
    const header = (await page.getByRole("banner").boundingBox())!;
    const target = page.locator(`#${id}`);
    await expect
      .poll(async () => (await target.boundingBox())!.y)
      .toBeGreaterThanOrEqual(header.height);
    expect((await target.boundingBox())!.y).toBeLessThan(header.height + 24);
  }
});
