import { expect, test } from "@playwright/test";
import { publicPages } from "../lib/public-pages";
import business from "../content/business.json";

const privatePages = [
  "/order/confirmed",
  "/unsubscribe",
  "/styleguide",
  "/admin/requests",
];
test.use({ viewport: { width: 390, height: 844 } });

for (const path of [...publicPages, ...privatePages]) {
  test(`${path} has usable mobile controls and a single main heading`, async ({
    page,
  }) => {
    test.skip(
      path === "/admin/requests" &&
        process.env.NEXT_PUBLIC_SITE_MODE === "live",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /.+/,
    );
    if (privatePages.includes(path)) {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    } else {
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        /\/video\//,
      );
      const canonical = await page
        .locator("link[rel=canonical]")
        .getAttribute("href");
      expect(new URL(canonical!).pathname).toBe(path);
    }
    const small = await page
      .locator("a,button,input,textarea,select")
      .evaluateAll((nodes) =>
        nodes.flatMap((node) => {
          if (node.closest(".honeypot,.skip-link")) return [];
          const target = node.matches('[type="radio"],[type="checkbox"]')
            ? node.closest("label")!
            : node;
          const { width, height } = target.getBoundingClientRect();
          return width && height && (width < 44 || height < 44)
            ? [target.outerHTML.slice(0, 90)]
            : [];
        }),
      );
    expect(small).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    await page.locator("footer").evaluate((el) => el.scrollIntoView());
    await expect
      .poll(() =>
        page.evaluate(() => {
          const bottom = document
            .querySelector(".bottom-bar")!
            .getBoundingClientRect().bottom;
          return (
            bottom <=
            document.querySelector("footer")!.getBoundingClientRect().top + 1
          );
        }),
      )
      .toBe(true);
  });
}

test("restaurant and sitemap share only public information", async ({
  page,
}) => {
  await page.goto("/");
  const data = JSON.parse(
    await page.locator('script[type="application/ld+json"]').innerText(),
  );
  expect(data).toMatchObject({
    "@type": "Restaurant",
    name: business.name,
    telephone: business.phone,
    address: { streetAddress: business.address.street },
  });
  expect(JSON.stringify(data)).not.toMatch(/rating|review|confirm/i);
  const xml = await (await page.request.get("/sitemap.xml")).text();
  expect(
    [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
      (match) => new URL(match[1]).pathname,
    ),
  ).toEqual(publicPages);
});

test("the four counters never include URLs, cart details or form data", async ({
  page,
}) => {
  const events: unknown[] = [];
  await page.route("**/api/count", (route) => {
    expect(route.request().headers().referer).toBeUndefined();
    events.push(route.request().postDataJSON());
    return route.fulfill({ json: { ok: true } });
  });
  await page.route("**/api/checkout", (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  await page.clock.setFixedTime(new Date("2026-12-14T18:00:00-05:00"));
  await page.goto("/?sample=private");
  await page.getByRole("button", { name: "Replay" }).click();
  await page.getByRole("button", { name: "Increase headcount" }).click();
  await page.getByRole("button", { name: "Decrease headcount" }).click();
  await page.getByRole("button", { name: "Add squad order" }).click();
  await expect.poll(() => events.length).toBe(2);
  await page.getByRole("banner").getByRole("link", { name: /Order/ }).click();
  await page.getByRole("banner").getByRole("button", { name: /Cart/ }).click();
  await page.getByRole("button", { name: "Checkout" }).click();
  await expect.poll(() => events.length).toBe(3);
  const link = page
    .getByRole("dialog", { name: "Your cart" })
    .getByRole("link", { name: /on DoorDash/ });
  await link.evaluate((el) =>
    el.addEventListener("click", (event) => event.preventDefault()),
  );
  await link.press("Enter");
  await expect
    .poll(() => events)
    .toEqual(
      [
        "hero_replay",
        "squad_builder_used",
        "checkout_started",
        "doordash_clicked",
      ].map((action) => ({ action })),
    );
});

test("skipping the introduction puts keyboard focus before the pickup link", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip", exact: true }).press("Enter");
  await expect(page.locator("h1")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".route-links a").first()).toBeFocused();
});

test("date and time subfields keep the focus ring clear of the shortcut bar", async ({
  page,
}) => {
  await page.goto("/groups#request");
  for (const label of ["Date", "Pickup time"]) {
    const field = page.getByLabel(label, { exact: true });
    await field.focus();
    await page.keyboard.press("ArrowRight");
    await expect(field).toHaveCSS("outline-style", "solid");
    const box = await field.boundingBox();
    expect(box!.y).toBeGreaterThan(76);
    expect(box!.y + box!.height).toBeLessThan(844 - 76);
  }
});
