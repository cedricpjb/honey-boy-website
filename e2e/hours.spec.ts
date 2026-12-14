import { expect, test } from "@playwright/test";
import business from "../content/business.json";

const FULL = "Closed · Opens Mon 5:00\u00a0PM · hours not yet confirmed";
const SHORT = "Closed · opens Mon 5\u00a0PM · unconfirmed";

for (const width of [390, 1440])
  for (const path of ["/", "/order", "/find-us"])
    test(`${path} words the hours one way at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.clock.setFixedTime(new Date("2026-12-13T16:00:00-05:00"));
      await page.goto(path);
      const full = page.locator('[data-hours-status="full"]');
      await expect(full.first()).toHaveText(FULL);
      for (const text of await full.allTextContents()) expect(text).toBe(FULL);
      for (const text of await page
        .locator('[data-hours-status="short"]')
        .allTextContents())
        expect(text).toBe(SHORT);
      await expect(page.getByText(/call for hours/i)).toHaveCount(0);
      await expect(
        page.locator(`a[href="tel:${business.phone}"]`).first(),
      ).toBeAttached();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    });
