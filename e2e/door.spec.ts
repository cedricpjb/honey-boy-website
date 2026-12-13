import { expect, test, type Page } from "@playwright/test";
import { walkthrough } from "../lib/video";

const { filmed, cues, duration } = walkthrough();
const hero = (page: Page) =>
  page.getByRole("region", { name: "Find the door" });

for (const setting of ["reduced motion", "Save-Data"]) {
  test(`${setting} shows numbered directions without video requests`, async ({
    page,
  }) => {
    const downloads: string[] = [];
    page.on("request", (r) => {
      if (r.url().endsWith(".mp4")) downloads.push(r.url());
    });
    if (setting === "reduced motion")
      await page.emulateMedia({ reducedMotion: "reduce" });
    else
      await page.addInitScript(() =>
        Object.defineProperty(navigator, "connection", {
          value: { saveData: true },
        }),
      );
    await page.goto("/");
    await expect(hero(page).getByText("Show me the way")).toBeVisible();
    await expect(hero(page).locator("ol")).toHaveCSS(
      "list-style-type",
      "decimal",
    );
    await expect(hero(page).locator("ol li")).toHaveText(
      cues.map((cue) => cue.label),
    );
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Pause video" })).toHaveCount(
      0,
    );
    if (filmed) await expect(page.locator("picture img")).toBeVisible();
    else await expect(page.getByText("Walkthrough placeholder")).toBeVisible();
    expect(downloads).toEqual([]);
  });
}

test("pickup is reachable during the first route on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Skip", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("banner")
    .getByRole("link", { name: /order pickup/i })
    .click();
  await expect(page).toHaveURL(/\/order$/);
});

test("step captions follow playback, freeze on pause, and reset on replay", async ({
  page,
}) => {
  await page.goto("/");
  const bar = page.getByRole("progressbar");
  await expect(bar).toHaveAttribute("aria-valuenow", "2", { timeout: 15000 });
  await page.getByRole("button", { name: "Pause video" }).click();
  await expect(page.locator(".route-caption")).toContainText(cues[1].label);
  if (filmed) {
    await expect(page.locator("video")).toHaveJSProperty("paused", true);
    await page
      .locator("video")
      .evaluate(
        (v: HTMLVideoElement, t) => (v.currentTime = t),
        cues[2].start + 0.1,
      );
    await expect(bar).toHaveAttribute("aria-valuetext", cues[2].label);
  }
  const progress = page.locator(".route-progress i");
  const positions = () =>
    progress.evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).transform),
    );
  await expect(page.getByRole("button", { name: "Play video" })).toBeVisible();
  const paused = await positions();
  await page.waitForTimeout(400);
  expect(await positions()).toEqual(paused);
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(bar).toHaveAttribute("aria-valuetext", cues[0].label);
  await expect(page.getByRole("button", { name: "Pause video" })).toBeVisible();
  await expect.poll(positions).not.toEqual(paused);
});

test("one full pass reveals the actions and a reload remembers it", async ({
  page,
}) => {
  await page.goto("/");
  const way = hero(page).getByText("Show me the way");
  const skip = page.getByRole("button", { name: "Skip", exact: true });
  await expect(skip).toBeVisible();
  await expect(way).toHaveCount(0);
  await expect(way).toBeVisible({ timeout: (duration + 4) * 1000 });
  await expect(skip).toHaveCount(0);
  if (filmed)
    await expect(page.locator("video")).toHaveJSProperty("loop", true);
  await page.reload();
  await expect(way).toBeVisible();
  await expect(skip).toHaveCount(0);
  await way.click();
  await expect(page).toHaveURL(/\/find-us$/);
  if (filmed)
    await expect(page.locator("track")).toHaveAttribute(
      "src",
      "/video/find-us.vtt",
    );
});

test("skip still works when storage is blocked", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("storage blocked");
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(hero(page).getByText("Show me the way")).toBeVisible();
});
