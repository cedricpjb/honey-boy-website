import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const videos = readdirSync("public/video", {
  recursive: true,
  encoding: "utf8",
}).filter((name) => /\.mp4$/i.test(name));

it.for(videos)("%s has no audio streams", (name, { skip }) => {
  const probe = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "a",
      "-show_entries",
      "stream=index",
      "-of",
      "csv=p=0",
      join("public/video", name),
    ],
    { encoding: "utf8" },
  );
  if (
    process.env.CI &&
    (probe.error as NodeJS.ErrnoException)?.code === "ENOENT"
  ) {
    skip("ffprobe is missing from PATH in CI. Install FFmpeg to check audio.");
  }
  if (probe.error) throw probe.error;
  expect(probe.status, probe.stderr).toBe(0);
  expect(probe.stdout.trim()).toBe("");
});
