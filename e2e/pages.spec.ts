import { expect, test } from "@playwright/test";
import business from "../content/business.json";
import route from "../content/find-us.json";

for (const [path, heading] of [
  ["/find-us", "Find us"],
  ["/story", "Our story"],
  ["/groups", "Squad orders & catering"],
]) {
  for (const width of [320, 390, 1440]) {
    test(`${path} has no sideways scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    });
  }
}

test("find us lists every step, tags unconfirmed notes and titles the map", async ({
  page,
}) => {
  await page.goto("/find-us");
  const main = page.getByRole("main");
  for (const { label } of route.steps)
    await expect(main.getByRole("heading", { name: label })).toBeVisible();
  await expect(
    main.getByRole("img", { name: /^Landmark for step/ }),
  ).toHaveCount(route.steps.filter(({ photo }) => photo).length);
  await expect(main.locator(".todo").first()).toHaveText("Not confirmed yet");
  await expect(main).not.toContainText("TODO");
  await expect(main.locator('[data-hours-status="full"]')).toBeVisible();
  await expect(main.locator("iframe")).toHaveAttribute("title", /^Map of /);
});

test("story states the opening date and marks what is missing", async ({
  page,
}) => {
  await page.goto("/story");
  const main = page.getByRole("main");
  await expect(main).toContainText("opened September 16, 2026");
  await expect(main).toContainText("Nothing has been written yet.");
});

test("the squad builder recalculates and fills the cart", async ({ page }) => {
  await page.goto("/groups");
  const squad = page.locator("#squad");
  await expect(squad).toContainText("8 people × 3 each = 24 slices.");
  await squad
    .getByRole("button", { name: "Decrease slices per person" })
    .click();
  await expect(squad).toContainText("8 people × 2 each = 16 slices.");
  await squad.getByRole("button", { name: "Add to cart" }).click();
  // 16 slices = 2 pies as one Daily Double, plus 2 ranch.
  await expect(page.getByRole("banner").locator(".count")).toHaveText(
    "3 items in cart",
  );
});

test("the request form shows errors by the field and focuses the first invalid field", async ({
  page,
}) => {
  await page.goto("/groups");
  const form = page.getByRole("form", { name: "Group & catering requests" });
  const email = form.getByRole("textbox", { name: "Email" });
  await email.fill("sam@");
  await email.blur();
  await expect(email).toHaveAccessibleDescription(/Enter an email address/);
  await email.fill("sam@example.com");
  await expect(email).not.toHaveAttribute("aria-invalid");
  await form.getByRole("button", { name: "Send request" }).click();
  await expect(form.getByLabel("Name")).toBeFocused();
  await expect(form.locator('input[name="website"]')).toHaveAttribute(
    "tabindex",
    "-1",
  );
  await expect(
    page.getByRole("main").getByRole("link", { name: business.phoneDisplay }),
  ).toBeVisible();
});
