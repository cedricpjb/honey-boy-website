import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { loadFindUs } from "../../lib/content";
import { captions, timeline } from "../../lib/walkthrough";

function encode(...args: string[]) {
  const result = spawnSync(
    "ffmpeg",
    ["-nostdin", "-hide_banner", "-loglevel", "error", ...args],
    { stdio: "inherit" },
  );
  if (result.status !== 0)
    throw new Error(
      "FFmpeg failed. Check the clip and encoder support (libx264, AAC and libaom-av1).",
    );
}

function build(input: string) {
  for (const tool of ["ffmpeg", "ffprobe"]) {
    if (spawnSync(tool, ["-version"]).status !== 0) {
      throw new Error(
        `${tool} is missing. Install FFmpeg and add its bin directory to PATH. Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg · Linux: sudo apt install ffmpeg`,
      );
    }
  }
  if (!input) throw new Error("Usage: npm run video:build -- <clip>");
  const clip = resolve(input);
  if (!statSync(clip).isFile()) throw new Error("Choose a video file.");
  const { start, end, speed, duration, full } = timeline(loadFindUs());
  const probe = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "stream=codec_type,duration:format=duration",
        "-of",
        "json",
        clip,
      ],
      { encoding: "utf8" },
    ),
  );
  const streams: { codec_type: string; duration?: string }[] = probe.streams;
  const video = streams.find((s) => s.codec_type === "video");
  const seconds = Number(video?.duration ?? probe.format.duration);
  if (
    !video ||
    !(seconds >= 30 && seconds <= 90) ||
    Math.max(end, full[full.length - 1].end) > seconds
  ) {
    throw new Error(
      "Use a 30–90 second take with all step and hero times inside the clip.",
    );
  }
  const audio = streams.some((s) => s.codec_type === "audio");
  const out = resolve("public/video");
  mkdirSync(out, { recursive: true });
  const temp = mkdtempSync(join(out, ".encode-"));
  const file = (suffix: string) => join(temp, "find-us-" + suffix);
  const h264 = [
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-map_metadata",
    "-1",
  ];
  // The December walk has storefronts and menu screens above the midline.
  const crop = (w: number, h: number, vertical = 0.5) =>
    `scale=trunc(ih*dar/2)*2:ih,setsar=1,scale=${w}:${h}:force_original_aspect_ratio=increase:force_divisible_by=2,crop=${w}:${h}:(iw-ow)/2:(ih-oh)*${vertical},setsar=1`;
  try {
    encode(
      "-i",
      clip,
      ...(audio ? [] : ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]),
      "-map",
      "0:v:0",
      "-map",
      audio ? "0:a:0" : "1:a:0",
      "-t",
      String(seconds),
      "-vf",
      `fps=30,${crop(720, 1280)}`,
      ...h264,
      "-crf",
      "21",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      file("full.mp4"),
    );
    for (const [name, filter] of [
      ["mobile", crop(720, 1280)],
      ["desktop", crop(1280, 720, 0.25)],
    ]) {
      const rate = Math.round(20000 / duration) + "k";
      encode(
        "-ss",
        String(start),
        "-t",
        String(end - start),
        "-i",
        clip,
        "-an",
        "-vf",
        `setpts=(PTS-STARTPTS)/${speed},fps=30,${filter}`,
        ...h264,
        "-b:v",
        rate,
        "-maxrate",
        rate,
        "-bufsize",
        "3200k",
        file(`hero-${name}.mp4`),
      );
      const door = full[1] ?? full[0];
      const poster = file(name === "mobile" ? "poster" : "poster-desktop");
      for (const ext of ["avif", "jpg"]) {
        encode(
          "-ss",
          String((door.start + door.end) / 2),
          "-i",
          clip,
          "-vf",
          filter,
          "-frames:v",
          "1",
          "-map_metadata",
          "-1",
          ...(ext === "avif"
            ? ["-c:v", "libaom-av1", "-still-picture", "1", "-crf", "32"]
            : ["-q:v", "3"]),
          poster + "." + ext,
        );
      }
    }
    writeFileSync(join(temp, "find-us.vtt"), captions(full));
    for (const name of readdirSync(temp)) {
      const source = join(temp, name);
      if (!statSync(source).size) throw new Error(`Empty output: ${name}`);
      renameSync(source, join(out, name));
      console.log(`Created public/video/${name}`);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

try {
  build(process.argv[2]);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
