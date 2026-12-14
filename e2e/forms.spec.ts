import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("the group form preserves work across a failure and clears it on success", async ({
  page,
}) => {
  let attempts = 0;
  await page.route("**/api/groups", (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      name: "Demo",
      headcount: "20",
      website: "",
    });
    return route.fulfill({
      status: ++attempts === 1 ? 503 : 200,
      json: { ok: attempts > 1 },
    });
  });
  await page.goto("/groups");
  const form = page.getByRole("form", { name: "Group & catering requests" });
  const inputs = {
    name: "Demo",
    email: "demo@example.org",
    phone: "6145550123",
    date: "2099-10-15",
    pickupTime: "20:15",
    headcount: "20",
  };
  for (const [name, value] of Object.entries(inputs))
    await form.locator(`[name="${name}"]`).fill(value);
  const submit = form.getByRole("button", { name: "Send request" });
  await submit.click();
  await expect(form.getByRole("status")).toContainText("try again later");
  await expect(form.getByLabel("Name")).toHaveValue(inputs.name);
  await submit.click();
  await expect(form.getByRole("status")).toContainText("Demo request saved");
  await expect(form.getByLabel("Name")).toHaveValue("");
});

test("Honey Club needs a number only when texts are requested", async ({
  page,
}) => {
  await page.route("**/api/honey-club", (route) => {
    expect(route.request().postDataJSON()).toEqual({
      email: "demo@example.org",
      smsConsent: true,
      consentVersion: "1",
      phone: "6145550123",
      website: "",
    });
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto("/privacy");
  const form = page.getByRole("form", { name: "Honey Club" });
  await form.getByLabel("Email address").fill("Demo@example.org");
  await form.getByRole("checkbox").check();
  await form.getByRole("button").click();
  await expect(form.getByLabel("Mobile number")).toBeFocused();
  await form.getByLabel("Mobile number").fill("6145550123");
  await form.getByRole("button").click();
  await expect(form.getByRole("status")).toContainText("Thanks");
  await expect(form.getByRole("checkbox")).not.toBeChecked();
  await expect(form.getByLabel("Mobile number")).toHaveCount(0);
});

test("unsubscribe requires confirmation and keeps the link out of the request URL", async ({
  page,
}) => {
  let calls = 0;
  const token = randomUUID();
  await page.route("**/api/honey-club/unsubscribe", (route) => {
    calls++;
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON().token).toBe(token);
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto("/unsubscribe#" + token);
  expect(calls).toBe(0);
  await page.getByRole("button", { name: "Unsubscribe" }).click();
  await expect(page.getByRole("main")).toContainText("You’re unsubscribed");
  expect(calls).toBe(1);
  expect(page.url()).not.toContain(token);
});

test("the demo viewer hides requests until unlocked and clears them on hide", async ({
  page,
}) => {
  await page.route("**/api/admin/requests", (route) =>
    route.fulfill({
      json: {
        requests: [
          {
            id: randomUUID(),
            name: "Demo group",
            phone: "6145550123",
            email: "demo@example.org",
            headcount: 20,
            pickup_date: "2099-10-15",
            pickup_time: "20:15:00",
            notes: "Sample details",
          },
        ],
      },
    }),
  );
  await page.goto("/admin/requests");
  const main = page.getByRole("main");
  await expect(main).not.toContainText("Demo group");
  await main.getByLabel("Demo password").fill(randomUUID());
  await main.getByRole("button", { name: "View requests" }).click();
  await expect(main).toContainText("Demo group");
  await main.getByRole("button", { name: "Hide requests" }).click();
  await expect(main).not.toContainText("Demo group");
  await expect(main.getByLabel("Demo password")).toHaveValue("");
});

for (const [width, height] of [
  [390, 844],
  [1440, 900],
]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`forms screenshots at ${width}px in ${colorScheme} mode`, async ({
      page,
    }, info) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      for (const [path, section] of [
        ["/groups", "request"],
        ["/groups", "club"],
        ["/privacy", "privacy"],
        ["/admin/requests", "admin"],
        ["/unsubscribe", "unsubscribe"],
      ]) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        if (section === "request" && width === 390)
          await page
            .locator(".request .pill")
            .evaluate((el) => el.scrollIntoView({ block: "center" }));
        else if (section === "request")
          await page
            .locator(".request")
            .evaluate((el) => el.scrollIntoView({ block: "start" }));
        if (section === "club" && colorScheme === "dark")
          await page.locator("#honey-club").getByRole("checkbox").check();
        if (section === "club")
          await page
            .locator("#honey-club")
            .evaluate((el) => el.scrollIntoView({ block: "center" }));
        if (section === "club" || section === "request") {
          await expect(page.locator(".site-header")).toHaveCSS(
            "background-color",
            "rgb(200, 16, 46)",
          );
          await expect(
            page.locator(
              section === "club" ? "#honey-club button" : ".request .pill",
            ),
          ).toBeInViewport({ ratio: 1 });
        }
        await expect(page.getByRole("main")).toBeVisible();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        await page.screenshot({
          path: info.outputPath(
            `forms-${section}-${width}x${height}-${colorScheme}.png`,
          ),
          animations: "disabled",
        });
      }
    });
  }
}
