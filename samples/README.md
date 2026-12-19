# Samples

Real outputs produced with this editor's tools (timelines built via MCP
`call-batch`, visuals rendered headless Chromium + ffmpeg or Remotion).
Large MP4s are not committed; scene source + render scripts are, so every
sample is reproducible.

| Sample | Format | Length | Source | Notes |
| --- | --- | --- | --- | --- |
| SEO Fundamentals explainer | 1920×1080 | 3:59 | [`explainer-seo/`](./explainer-seo/) | 8 chapters, coded presenter avatar (audio-envelope mouth), voiceover, burned captions, blink-scan clean (7,169 frames) |
| MCP Video Editor setup tutorial | 1920×1080 | 3:52 | [`explainer-setup/`](./explainer-setup/) | Non-technical setup walkthrough, same coded avatar pipeline |
| HVAC short-cycle short | 1080×1920 | ~16s | [`shorts/hvac-short-cycle.html`](./shorts/hvac-short-cycle.html) | Kinetic type + voiceover + presenter PiP |
| MadeForward intro short | 1920×1080 | ~12s | [`shorts/madeforward-intro.html`](./shorts/madeforward-intro.html) | Brand intro, navy/lime |
| Pest termite-signs short | 1080×1920 | ~17s | [`shorts/pest-termite-signs.html`](./shorts/pest-termite-signs.html) | Local-service explainer short |
| Remotion brand intro | 1920×1080 | 15s | [`remotion-madeforward-intro/`](./remotion-madeforward-intro/) | Spring animations via `render_project`, concurrency=1, blink-scan verified |
| Remotion smoke | 1920×1080 | 3s | [`remotion-smoke/`](./remotion-smoke/) | Minimal composition proving the render path |

## Render a sample

Explainer/shorts scenes are self-contained HTML captured frame-by-frame with
headless Chromium, then encoded with ffmpeg (see each folder's `render.mjs`).
Remotion samples: `npm install` inside the sample folder (bring your own
Remotion license for your team size), then render through the editor's
`render_project` tool or `npx remotion render src/index.ts <Composition> out.mp4 --concurrency=1`.

Quality gate used for every delivered sample: full decode check, ffprobe
verification, poster-frame visual check, and a luminance blink scan (no
single-frame brightness drops). Longer render beats a corrupted-looking video.
