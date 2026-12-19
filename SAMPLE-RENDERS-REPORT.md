# Sample explainer renders — report (2026-12-19)

Jojo confirmed: npm ci both pinned clones, build editor, download Chromium,
create sample explainer videos, no API keys. All steps executed as confirmed.
No commit/push. No API keys configured. Shipped explainer SKILL.md NOT installed.

## Install / build / browser
- `npm ci` in ~/workspace/mcp-video-editor (@ b23b680) and
  ~/workspace/skill-installs/explainer-video (@ 47369c4, scan PASS WITH CAUTIONS).
- Editor built: `npm run build` (tsc), dist/index.js present.
- Connector doctor: ok=true (node v24.22.1, deps installed, built, ffmpeg present).
- Live list-tools: **59 tools**.
- Chromium: Playwright chromium-1255 / Chrome Headless Shell 159.0.8154.6
  downloaded to ~/workspace/tools/chromium/ (~700MB total incl. headless shell
  + bundled ffmpeg). Render binary:
  ~/workspace/tools/chromium/chromium-1255/chrome-linux64/chrome (CHROME_PATH).

## Connector fix made during this run
Single call-tool spawns a fresh server per call, so open-project state was lost
(add_track failed "not open"). Added `call-batch` to editor_ctl.py: runs a JSON
list of {name,arguments} in ONE server session, fills {{project_id}}/{{track_id}}
from earlier results (track id parsed from get_timeline; add_track returns none).
Dry-run default preserved. py_compile clean.

## Samples (custom scenes, explainer engine contract READY/seekTo/DUR)
Scenes: ~/workspace/mcp-video-editor/samples-custom/*.html (own text, MadeForward
navy #092742 / off-white / lime; no channel-name styles, no client glory).
Render: `CHROME_PATH=... node core/cli.mjs render <scene>.html --aspect <a> --out <mp4> --silent`
(no sponsor TTS/network; silent AAC track added by ffmpeg, faststart).

| Sample | Aspect | Duration | Render time | Size | ffprobe |
|---|---|---|---|---|---|
| sample-hvac-short-cycle-9x16.mp4 | 1080x1920 | 15.0s | 38.0s | 569,264 B | h264 + aac |
| sample-madeforward-intro-16x9.mp4 | 1920x1080 | 10.0s | 22.7s | 343,307 B | h264 + aac |
| sample-pest-termite-signs-9x16.mp4 | 1080x1920 | 15.0s | 32.7s | 506,202 B | h264 + aac |

Delivered in ~/workspace/your_files/. Poster frame visually checked (HVAC).

## What went through the editor vs explainer directly (honest)
- Explainer engine rendered the visual MP4s directly (custom HTML scenes).
- Editor genuinely participated via connector call-batch for all 3 samples:
  create_project (opencut) → open_project → add_track → get_timeline →
  add_video_clip (explainer MP4) → add_text (caption) → set_export_params →
  save_project. All steps isError=false; projects saved under
  ~/Documents/OpenCut/projects/. HVAC project proj_5azv1aDPuxzC verified
  reopened: 15,000,000us, 1 track, 1 material, 1 text.
- render_project (engine=motion) FAILED: "npm error could not determine
  executable to run" — motion executable is not in editor deps. Also outputPath
  must live under ~/Videos/mcp-video-editor (path-escape guard). So final MP4s
  are explainer render + ffmpeg silent-audio/faststart, NOT editor-rendered.
  Fixing render_project needs the motion/hyperframes/remotion runtime decision.
- Voice: none (no keys, no sponsor TTS). Captions are burned-in scene text.

## Limits / next
- Samples are clean kinetic-type scenes, not the 132 style templates; using a
  template's demo content as-is would carry its demo text — custom scenes were
  the honest route. Richer visuals = write scenes against a style or use
  Three.js templates with own content.
- Render speed on this VM: ~2.3-2.5x realtime at 1080p30 frame-stepping.
  Kaggle offload pack remains the heavy-job route.
- Desktop/Magnitude editor still needs Tailscale+SSH; connector drives VM clone.

## v2 — voiceover + presenter PiP (2026-12-19)
Jojo: "butngi sab ug audio naunsa tapos avatar". No API keys, no sponsor TTS,
no commit/push.
- Voice: Muse built-in TTS, English, default voice "Methodical Cobblestone",
  scripts matched to on-screen copy. Raw VO 18.28s/13.72s/19.32s; atempo 1.15
  + freeze-frame extension (tpad clone) instead of chipmunk audio.
- Avatar: LongCat still cannot run here/Kaggle (13.6B, ~24-32GB) — NOT faked.
  Static presenter PiP placeholder: Jojo's stylized 3D image, circular crop,
  lime ring, bottom-right, subtle scale pulse (2Hz, +/-12px) + bob. Poster
  frames visually checked: PiP does not cover captions.
- Editor: connector call-batch built v2 timelines (video + audio voice track +
  sticker track + presenter text note), 12/12 steps isError=false each.
  Connector fix: {{track_id}} now resolves to LAST track (was first, broke
  add_audio_clip on multi-track projects). Final mux is ffmpeg (render_project
  runtime still missing, as above).

| Sample v2 | Aspect | Duration | Size | ffprobe |
|---|---|---|---|---|
| sample-hvac-short-cycle-9x16-v2.mp4 | 1080x1920 | 16.3s | 1,587,019 B | h264 + aac, mean -20.7dB |
| sample-madeforward-intro-16x9-v2.mp4 | 1920x1080 | 12.33s | 1,024,312 B | h264 + aac, mean -20.4dB |
| sample-pest-termite-signs-9x16-v2.mp4 | 1080x1920 | 17.2s | 1,555,995 B | h264 + aac, mean -21.5dB |

Assets: ~/workspace/mcp-video-editor/samples-v2/ (vo-*.mp3, avatar-pip.png,
batch-*.json + results, poster-*-v2.jpg). Delivered in ~/workspace/your_files/.
