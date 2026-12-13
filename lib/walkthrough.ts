import type { FindUs } from "./content/schemas";

export type Cue = { n: number; label: string; start: number; end: number };

export function storyboard({ steps }: FindUs): Cue[] {
  return steps.map(({ n, label }, i) => ({
    n,
    label,
    start: i * 3,
    end: (i + 1) * 3,
  }));
}

export function timeline({ steps, heroClip: { start, end } }: FindUs) {
  if (start === null || end === null || end <= start) {
    throw new Error(
      "Set heroClip.start and end in content/find-us.json (seconds in the original clip).",
    );
  }
  let previousEnd = 0;
  const full = steps.map(({ n, label, videoStart, videoEnd }) => {
    if (
      videoStart === null ||
      videoEnd === null ||
      videoStart < previousEnd ||
      videoEnd <= videoStart
    ) {
      throw new Error(
        `Check step ${n} videoStart and videoEnd in content/find-us.json. Use ordered, non-overlapping seconds.`,
      );
    }
    previousEnd = videoEnd;
    return { n, label, start: videoStart, end: videoEnd };
  });
  if (start >= full[0].end || end <= full[full.length - 1].start) {
    throw new Error("Choose a heroClip range that includes every step.");
  }
  const length = end - start;
  const duration = length >= 10 && length <= 15 ? length : 12;
  const speed = length / duration;
  const hero = full.map((cue) => ({
    ...cue,
    start: Math.max(0, cue.start - start) / speed,
    end: Math.min(length, cue.end - start) / speed,
  }));
  return { start, end, speed, duration, full, hero };
}

export function captions(cues: Cue[]) {
  const stamp = (seconds: number) =>
    new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23);
  return (
    "WEBVTT\n\n" +
    cues
      .map(
        ({ start, end, n, label }) =>
          `${stamp(start)} --> ${stamp(end)}\n${n} · ${label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}\n`,
      )
      .join("\n")
  );
}
