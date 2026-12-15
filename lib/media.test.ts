import { readFileSync, statSync } from "node:fs";
import { expect, it } from "vitest";
import { loadFindUs, loadMenu, menuSchema } from "./content";
import { walkthrough } from "./video";
import { captions, timeline } from "./walkthrough";

function checkPhoto(path: string) {
  expect(path).toMatch(/^\/photos\/(find-us|menu)\/[a-z0-9-]+\.(jpg|avif)$/);
  for (const ext of ["jpg", "avif"]) {
    const file = "public" + path.replace(/\.[^.]+$/, "." + ext);
    expect(statSync(file).size).toBeGreaterThan(0);
  }
}

// FFmpeg writes a version 0 movie header for these short, fast-start MP4s.
function seconds(name: string) {
  const file = readFileSync("public/video/find-us-" + name + ".mp4");
  const header = file.indexOf("mvhd");
  expect(header).toBeGreaterThan(0);
  expect(file[header + 4]).toBe(0);
  return file.readUInt32BE(header + 20) / file.readUInt32BE(header + 16);
}

it("matches all four ordered steps to the encoded walk, captions and hero", () => {
  const route = loadFindUs();
  const { full, hero, start, end, duration } = timeline(route);
  const length = seconds("full");
  expect(length).toBeGreaterThanOrEqual(30);
  expect(length).toBeLessThanOrEqual(90);
  expect(full.map((cue) => cue.n)).toEqual([1, 2, 3, 4]);
  expect(full.at(-1)!.end).toBeLessThanOrEqual(length);
  expect(end).toBeLessThanOrEqual(length);
  expect(end - start).toBeGreaterThanOrEqual(10);
  expect(end - start).toBeLessThanOrEqual(15);
  expect(hero.every((cue) => cue.end > cue.start)).toBe(true);
  expect(walkthrough().filmed).toBe(true);
  for (const layout of ["mobile", "desktop"]) {
    expect(seconds("hero-" + layout)).toBeCloseTo(duration, 1);
  }
  expect(
    readFileSync("public/video/find-us.vtt", "utf8").replaceAll("\r\n", "\n"),
  ).toBe(captions(full));
  for (const step of route.steps) checkPhoto(step.photo!);
});

it("allows items without photos and requires a local path and alt text when present", () => {
  const menu = loadMenu();
  const items = menu.categories.flatMap(({ items }) => items);
  const pictured = items.filter((item) => item.photo);
  expect(pictured.map(({ id }) => id)).toEqual(["whole-og-pepperoni"]);
  const item = pictured[0];
  checkPhoto(item.photo!.path);
  item.photo = { path: item.photo!.path, alt: " " };
  expect(menuSchema.safeParse(menu).success).toBe(false);
  item.photo = { path: "/photos/menu/../other.jpg", alt: "Pie" };
  expect(menuSchema.safeParse(menu).success).toBe(false);
  delete item.photo;
  expect(menuSchema.safeParse(menu).success).toBe(true);
});
