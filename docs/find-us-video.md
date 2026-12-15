# The find-the-door video (the site's signature feature)

Honey Boy is inside Eupouria, so first-timers on High Street don't know where to walk in. The homepage hero turns that problem into the brand: a first-person walk from the sidewalk to the Honey Boy counter, with numbered steps on screen. The same clip becomes an Instagram/TikTok reel ("How to find Honey Boy").

## Why a hero and not a loading screen
A screen that blocks the site while a video plays makes people wait, slows the first paint on phones, and hurts Google ranking. So we keep your idea but never block anything:
- **First visit:** the hero *is* the walkthrough. It plays the route once with step captions and a progress bar; then the headline and buttons rise in. It feels like an intro, but `ORDER PICKUP` works from the first second and there's a `SKIP` button.
- **Return visits** (remembered in localStorage): the headline and buttons show right away and the walkthrough loops quietly behind them.
- **Reduced motion or Save-Data:** no autoplay. Show the door poster and the numbered steps.
- `SHOW ME THE WAY` plays the full version without an audio track on `/find-us`.

## Filming it (Cedric, iPhone)
- Ask the owners (and Eupouria) before posting it publicly. Film at a quiet time (around opening) so there are few faces; blur any you can't avoid.
- Settings: 4K or 1080p at 30 fps, **Action mode** (or Cinematic off, stabilisation on), lens 0.5× or 1×, exposure locked on the brightest scene. Turn **HDR Video off** (Settings → Camera → Record Video), or the converted video can look washed out. Hold the phone **vertically** for the mobile/reel version; walk slowly and steadily.
- Route, one continuous take if you can (do 3 takes):
  1. On High Street at a spot people actually arrive (the bus stop or the Gateway garage side): turn to show Eupouria's front.
  2. Walk to the entrance; pause 2 seconds on the sign/door.
  3. Open the door, walk in, show the turn toward the Honey Boy counter.
  4. Land on the counter or a pie coming out (end on food).
- Also shoot: 1 still photo of each landmark, 1 clean photo of the entrance (the poster), and 10 seconds of a pie or slice close-up.
- Drop the files in a folder outside the repo and note the time of each step in `content/find-us.json`.

## Specs the code expects
| File | Use | Spec |
| --- | --- | --- |
| `public/video/find-us-hero-mobile.mp4` | hero on phones | 720x1280 (9:16), 10–15 s, H.264, no audio, about 2–3 MB, `faststart` |
| `public/video/find-us-hero-desktop.mp4` | hero on wide screens | 1280x720 (16:9, centred horizontally, framed high for the signs, never stretched), same length, no audio |
| `public/video/find-us-full.mp4` | `/find-us` page | 1080x1920 or 720x1280, 30–90 s, H.264, no audio, with `find-us.vtt` captions |
| `public/video/find-us-poster.avif` (+ `.jpg`) | poster and reduced-motion fallback | the entrance door, both aspect ratios |

## Building and swapping the walkthrough

1. Use a 30–90 second take. Blur bystanders before encoding. Keep the entrance and counter in the centre of the shot for the landscape crop.
2. In `content/find-us.json`, enter `videoStart` and `videoEnd` for each step in seconds from the start of the take. Decimals are fine. Set `heroClip.start` and `heroClip.end` on that same clock, including all four steps. A 10–15 second selection keeps its speed. Other selections play in 12 seconds, with the captions adjusted to match. The full walkthrough retains the original timing. The build selects only the video stream and applies `-an` to every MP4, so no conversations, music or silent audio tracks are included.
3. Install FFmpeg with ffprobe, libx264 and libaom-av1 on PATH. Run `npm run video:build -- "path/to/clip.mov"`. The portrait poster uses the original `find-us-poster` name and the landscape version adds `-desktop`. Both use the midpoint of the front-door step. Check the door is visible in both crops.
4. Rebuild the site with the generated files in `public/video/`. Review the full caption track and both hero layouts before publishing. Keep the placeholder notice until the owners approve the steps and Cedric updates the content provenance. Regenerate after changing times or to refresh the full video's VTT after label edits.

## Captions
Step labels are real text over the video (not burned in), synced to `currentTime` from `content/find-us.json`, so they're readable without sound, by screen readers and by Google, and editable without re-encoding. Until the real clip exists, the hero uses a clearly labelled placeholder (a paper-texture loop with the steps animating), never stock footage of somewhere else.
