import { expect, it } from "vitest";
import { loadFindUs } from "./content";
import { captions, storyboard, timeline } from "./walkthrough";

const route = loadFindUs();
const timed = {
  ...route,
  heroClip: { start: 2, end: 38 },
  steps: route.steps.map((step, i) => ({
    ...step,
    videoStart: i * 10,
    videoEnd: (i + 1) * 10,
  })),
};

it("keeps full captions on source time and scales the trimmed hero", () => {
  const { full, hero, speed } = timeline(timed);
  expect(speed).toBe(3);
  expect(hero[0].start).toBe(0);
  expect(hero[2].start).toBe(6);
  expect(hero.at(-1)?.end).toBe(12);
  expect(captions(full)).toContain(
    `00:00:20.000 --> 00:00:30.000\n3 · ${route.steps[2].label}`,
  );
});

it("formats fractional seconds, minute rollover and literal VTT text", () => {
  expect(
    captions([{ n: 1, label: "A & <B>", start: 1.025, end: 59.9999 }]),
  ).toBe("WEBVTT\n\n00:00:01.025 --> 00:01:00.000\n1 · A &amp; &lt;B&gt;\n");
});

it("keeps placeholder timing separate and rejects incomplete or overlapping cues", () => {
  expect(storyboard(route)[1].start).toBe(3);
  expect(() =>
    timeline({ ...timed, heroClip: { start: null, end: null } }),
  ).toThrow(/heroClip/);
  expect(() =>
    timeline({ ...timed, steps: [timed.steps[0], timed.steps[0]] }),
  ).toThrow(/videoStart/);
});
