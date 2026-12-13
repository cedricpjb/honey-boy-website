import { existsSync } from "node:fs";
import { loadFindUs } from "./content";
import { storyboard, timeline } from "./walkthrough";

export function walkthrough() {
  const route = loadFindUs();
  const filmed = [
    "hero-mobile.mp4",
    "hero-desktop.mp4",
    "poster.avif",
    "poster.jpg",
    "poster-desktop.avif",
    "poster-desktop.jpg",
  ].every((name) => existsSync(`public/video/find-us-${name}`));
  const cut = filmed ? timeline(route) : null;
  const cues = cut?.hero ?? storyboard(route);
  return {
    cues,
    duration: cut?.duration ?? cues[cues.length - 1].end,
    filmed,
    unconfirmed: Boolean(route.confirm),
  };
}
