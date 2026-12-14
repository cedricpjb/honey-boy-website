import { expect, test } from "@playwright/test";
import business from "../content/business.json";

test("the menu traps Tab, closes on Escape and returns focus", async ({
  page,
}) => {
  await page.goto("/styleguide");
  const toggle = page.getByRole("button", { name: "Open menu" });
  const dialog = page.getByRole("dialog", { name: "Site menu" });
  await toggle.click();
  const close = dialog.getByRole("button", { name: "Close menu" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("link", { name: business.phoneDisplay }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await dialog.getByRole("link", { name: "Honey Club" }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator("#honey-club")).toBeInViewport();
  await expect(
    page
      .getByRole("contentinfo")
      .getByRole("textbox", { name: "Email address" }),
  ).toBeEnabled();
  await expect(page.getByRole("button", { name: "Join" })).toBeEnabled();
});

test("the styleguide stays private and switches all display faces", async ({
  page,
}) => {
  await page.goto("/styleguide");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  for (const name of ["Bagel Fat One", "Shrikhand", "Bowlby One"]) {
    await page.locator(".faces label").filter({ hasText: name }).click();
    await expect(page.getByRole("radio", { name })).toBeChecked();
    await expect(page.locator("h1")).toHaveCSS("font-family", new RegExp(name));
    await expect(page.locator(".guide p").first()).toHaveCSS(
      "font-family",
      /satoshi/i,
    );
  }
  const stepper = page.getByRole("group", { name: "quantity" });
  await expect(stepper.getByLabel("Decrease quantity")).toBeDisabled();
  await stepper.getByLabel("Increase quantity").click();
  await expect(stepper.locator("output")).toHaveText("2");
  await page.getByRole("button", { name: "Reset quantity" }).click();
  await expect(stepper.locator("output")).toHaveText("1");
  const email = page
    .getByRole("main")
    .getByRole("textbox", { name: "Email address" });
  await email.fill("invalid");
  await email.blur();
  await expect(email).toHaveAccessibleDescription(/Enter an email address/);
  await email.fill("you@example.com");
  await expect(email).not.toHaveAttribute("aria-invalid");
});

for (const width of [320, 390, 768, 769, 1440]) {
  test(`header and footer boundaries at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/styleguide");
    await page.evaluate(() => document.fonts.ready);
    const header = page.locator(".site-header");
    const bar = page.locator(".bottom-bar");
    await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(bar).toBeHidden();
    await page.locator(".red-band").scrollIntoViewIfNeeded();
    await page.locator(".red-band").evaluate((el) => el.scrollIntoView());
    await expect(header).toHaveCSS("background-color", "rgb(200, 16, 46)");
    await expect(page.locator(".drip")).toHaveCSS("transform", "none");
    if (width <= 768) await expect(bar).toBeInViewport();
    else await expect(bar).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.getByRole("contentinfo")).toBeInViewport();
    if (width <= 768) {
      const bottom = await bar.evaluate(
        (el) => el.getBoundingClientRect().bottom,
      );
      const top = await page
        .locator("footer")
        .evaluate((el) => el.getBoundingClientRect().top);
      expect(bottom).toBeLessThanOrEqual(top + 1);
    }
  });
}
