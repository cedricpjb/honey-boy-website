import { expect, test } from "@playwright/test";
import { walkthrough } from "../lib/video";

for (const { width, height } of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test(`home hero fits below the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    if (walkthrough().filmed) {
      const video = page.locator("video");
      await expect(video).toHaveJSProperty("paused", false);
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentSrc))
        .toContain(width <= 768 ? "hero-mobile.mp4" : "hero-desktop.mp4");
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
        .toBeGreaterThan(0);
    }
    await page.evaluate(() => document.fonts.ready);
    const header = page.getByRole("banner");
    await expect(header).toHaveCount(1);
    const heading = page.getByRole("heading", { level: 1 });
    const introSize = await heading.evaluate((el) =>
      parseFloat(getComputedStyle(el).fontSize),
    );
    const headerBottom = await header.evaluate(
      (el) => el.getBoundingClientRect().bottom,
    );
    expect(
      await heading.evaluate((el) => el.getBoundingClientRect().top),
    ).toBeGreaterThanOrEqual(headerBottom);
    // The footer can scroll, but the concept notice must not push the hero below the fold.
    const main = page.getByRole("region", { name: "Find the door" });
    expect(
      await main.evaluate((el) => el.getBoundingClientRect().bottom),
    ).toBeLessThanOrEqual(height + 1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(page.getByRole("progressbar")).toBeInViewport();
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await expect(main.getByText("Show me the way")).toBeInViewport();
    expect(
      await heading.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ).toBeGreaterThan(introSize);
    expect(
      await main.evaluate((el) => el.getBoundingClientRect().bottom),
    ).toBeCloseTo(height, 0);
  });
}
