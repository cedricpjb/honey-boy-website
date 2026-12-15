import { expect, test } from "@playwright/test";
import menu from "../content/menu.json";

const photos = menu.categories.flatMap(({ items }) =>
  items.flatMap((item) => ("photo" in item && item.photo ? [item.photo] : [])),
);

for (const [name, width, height] of [
  ["mobile", 390, 844],
  ["desktop", 1440, 900],
] as const) {
  test(`the hero plays the whole vertical walk on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const video = page.locator(".door-hero video");
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0.5);
    await expect(video).toHaveJSProperty(
      "currentSrc",
      new URL("/video/find-us-hero-mobile.mp4", page.url()).href,
    );
  });
}

test("the full walkthrough waits for a click and carries captions", async ({
  page,
}) => {
  await page.goto("/find-us");
  const video = page.locator("video.walk-video");
  await expect(video).toHaveAttribute("preload", "none");
  await expect(video).toHaveAttribute("poster", "/video/find-us-poster.jpg");
  await expect(video).toHaveJSProperty("paused", true);
  await video.evaluate((v: HTMLVideoElement) => v.play());
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.5);
  await expect
    .poll(() =>
      video.evaluate((v: HTMLVideoElement) => v.textTracks[0].cues?.length),
    )
    .toBeGreaterThan(0);
});

test("menu photos show on the home card and the order row", async ({
  page,
}) => {
  for (const path of ["/", "/order"]) {
    await page.goto(path);
    for (const { alt } of photos) {
      const image = page.getByRole("main").getByRole("img", { name: alt });
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth))
        .toBeGreaterThan(0);
    }
  }
});
