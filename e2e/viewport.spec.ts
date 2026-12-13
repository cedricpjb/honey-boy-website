import { expect, test } from "@playwright/test";

for (const { width, height, fontSize } of [
  { width: 390, height: 844, fontSize: "48px" },
  { width: 1440, height: 900, fontSize: "144px" },
]) {
  test(`home hero fits below the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const header = page.getByRole("banner");
    await expect(header).toHaveCount(1);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCSS("font-size", fontSize);
    const headerBottom = await header.evaluate(
      (el) => el.getBoundingClientRect().bottom,
    );
    expect(
      await heading.evaluate((el) => el.getBoundingClientRect().top),
    ).toBeGreaterThanOrEqual(headerBottom);
    // The footer can scroll, but the concept notice must not push the hero below the fold.
    const main = page.getByRole("main");
    expect(
      await main.evaluate((el) => el.getBoundingClientRect().bottom),
    ).toBeLessThanOrEqual(height + 1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}
