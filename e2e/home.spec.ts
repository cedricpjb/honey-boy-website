import { expect, test } from "@playwright/test";
import business from "../content/business.json";

test("home shows the shop name and applies the site's crawler policy", async ({
  page,
}) => {
  const live = process.env.NEXT_PUBLIC_SITE_MODE === "live";
  const response = await page.goto("/");
  await expect(
    page.getByRole("banner").getByRole("link", { name: business.name }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "New York slices. Hot honey. Inside Eupouria.",
  );
  const banner = page.getByText(
    "Concept preview by Cedric Piard-Jn Baptiste, not the official Honey Boy Pizzeria site",
  );
  if (live) {
    await expect(banner).toHaveCount(0);
  } else {
    await expect(banner).toBeVisible();
  }
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    live ? "index, follow" : "noindex, nofollow",
  );
  expect(await response?.headerValue("x-robots-tag")).toBe(
    live ? null : "noindex, nofollow",
  );
  const robots = await page.request.get("/robots.txt");
  expect(await robots.text()).toContain(live ? "Allow: /" : "Disallow: /");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});
