# MCP Video Editor — smoke test + debug report (2026-12-19)

Clone `~/workspace/mcp-video-editor` @ b23b680 v1.3.0, connector
`~/workspace/custom-connectors/custom.mcp-video-editor/`. No commit/push,
no API keys, nothing posted. Throwaway project `proj_-v6Ba4HmBkTk`
created, exercised, deleted (backup retained by editor safety layer).

## Verdict

**All smoke checks passed.** One real bug found and fixed in the clone
(render backend spawn missing engine name). Update 2026-12-19 evening:
Jojo approved the Remotion download; `render_project` now produces a
real MP4 end-to-end (see Render proof below). Two more wiring bugs
found and fixed in the clone during that pass.

## Checks

| # | Check | Result |
|---|---|---|
| 1 | Connector `doctor` | PASS `ok=true`, node v24.22.1, deps+built, ffmpeg present |
| 2 | `list-tools` | PASS 59 tools (project 7, tracks/clips 11, text 5, transition/filter/effect/sticker/animation 8, effects catalog 3, audio 7, export/render 5, state/query 8, generation 4, voice 1) |
| 3 | Repo `npm run verify` (typecheck + build + `scripts/smoke.mjs`) | PASS 37/37 checks, before and after fix |
| 4 | Connector stub tests `tests/test_editor_ctl.py` | PASS all (doctor, list-tools, read-only call, mutating dry-run gate, --execute) |
| 5 | Dry-run gate: mutating batch without `--execute` | PASS not sent, plan printed |
| 6 | Live tool batch `--execute` (29 calls, throwaway OpenCut project) | PASS 29/29 `isError=false`: list/create/open project, video+audio+sticker tracks, add_video_clip, add_audio_clip, add_text, add_sticker, list_effects (45), list_shots (14, 10 categories), list_export_profiles, set_export_params, generate_voice dry-run, export_project dry-run, render_project dry-run, export_timeline_xml (xmeml v4, 3,286 B, 2 clipitems), get_project_state/clips/materials/texts/effects, list_render_tasks, save, close, get_open_project_ids |
| 7 | `render_project` outputPath guard | PASS refuses `/tmp/evil.mp4` (outside export root `~/Videos/mcp-video-editor`, override `MCP_VIDEO_EXPORT_DIR` in `src/utils/paths.ts:101`) |
| 8 | Explainer short render (madeforward-intro scene, 16:9) | PASS 10.0s 1920×1080 h264, 332,506 B, 25.4s render, ffprobe verified |
| 9 | Publish module: plan (long manifest), queue dry-run (teaser), queue `--execute` unapproved, status | PASS plan ok; dry-run fan-out; execute blocked `blocked_unapproved` all platforms; status round-trip |
| 10 | Kaggle pack: notebook JSON, `job_runner.py` py_compile, dry-run example manifest | PASS all; dry-run prints 3 jobs, executes nothing |
| 11 | Cleanup: delete throwaway project | PASS deleted, file gone, backup written |

## Bug found + fixed

**`render_project` could never render (root cause of earlier failure).**
`src/render/backends.ts:80` spawned `npx` with args `["render", ...]` —
the engine package name was missing, so npx tried to run a package
called `render`: exactly the earlier error *"npm error could not
determine executable to run"* (engine=motion maps to remotion).

Fix applied in clone only (not pushed):
```diff
- proc = spawn("npx", args, { shell: true, ... });
+ proc = spawn("npx", [backendEngine, ...args], { shell: true, ... });
```
Rebuilt (`npm run build`), `npm run verify` still 37/37, arg builders
verified by import (`buildRemotionArgs` → `['render','smoke','/tmp/x.mp4']`,
spawn now `npx remotion render smoke /tmp/x.mp4`).

## Render proof (Remotion, Jojo-approved 2026-12-19)

- Downloaded via npm into `samples/remotion-smoke/` (new minimal
  composition, navy/lime, `Smoke` 1920×1080@30, 90 frames):
  `remotion` + `@remotion/cli` **4.0.550** + react/react-dom 19.2.0,
  241 packages, 256 MB `node_modules`, install 50s. Note: the
  `remotion` package ships no bin — the CLI is `@remotion/cli`;
  `npx remotion` only resolves inside a project that has it installed,
  which is why the editor must run with cwd = the Remotion project root.
- Two more clone bugs fixed in `src/render/backends.ts` (not pushed):
  1. `buildRemotionArgs` omitted the entry file — Remotion CLI syntax is
     `remotion render <entry> <composition> <output>`; now passes the
     resolved entry path, plus `--browser-executable=$MCP_VIDEO_CHROME_PATH`
     when set (reused `~/workspace/tools/chromium` build, no extra
     Chrome Headless Shell download).
  2. Spawn cwd was the entry's directory (`src/`); now
     `remotionProjectRoot()` = parent of `src/`, so npx finds the
     project's local `@remotion/cli`.
- Live run via connector `call-batch --execute` (throwaway OpenCut
  project, deleted after; `MCP_VIDEO_EXPORT_DIR=~/workspace/mcp-video-editor/exports`):
  `render_project` engine=remotion, phase=complete, task
  `render_oUtRpPzrWf_K`, **40.5s** wall for a 3s video (includes
  bundling; steady-state renders should be faster).
- Output `exports/remotion-smoke.mp4`: ffprobe **h264, 1920×1080,
  30fps, 3.000s, 150,561 B**; poster frame at 2s visually checked
  (title, lime subtitle + progress bar clean). No audio track
  (composition has none).
- `npm run verify` still **37/37** after fixes.
- **Remotion licensing (agency use):** Free License covers individuals
  and teams/companies of **up to 3 people**, commercial use and
  automation included. MadeForwardCo is 5 people, so agency production
  use needs a Company License: Creators $25/month/seat, or Automators
  $0.01/render with $100/month minimum (an MCP editor spawning
  `npx remotion render` counts as automation). Jojo personal use stays
  free. Source: remotion.dev/docs/license/faq (checked 2026-12-19).

## Remaining issues (ranked)

1. HyperFrames runtime still not installed/tested; Remotion path is
   the verified one. `motion` engine maps to Remotion but
   `create_video` writes HyperFrames `index.html`, not a Remotion
   entry — motion renders would fail until that mismatch is resolved.
2. HyperFrames args are just `["render"]` — output path/composition not
   passed; untested against a real HyperFrames project.
3. `export_project` is a queued-task stub (dry-run preview verified);
   `render_project` is the verified real render path (Remotion).
4. `generate_voice` needs OpenAI/ElevenLabs key (BYOK) for real audio;
   dry-run verified only. Built-in TTS covers samples meanwhile.
5. GUI-bound tools (CapCut app, Blender live bridge) untestable headless
   on this VM; Blender `-b` engine needs a .blend + Blender binary.

## Exact commands

```text
python3 ~/workspace/custom-connectors/custom.mcp-video-editor/bin/editor_ctl.py doctor
python3 ~/workspace/custom-connectors/custom.mcp-video-editor/bin/editor_ctl.py list-tools
cd ~/workspace/mcp-video-editor && npm run verify        # 37 checks
python3 ~/workspace/custom-connectors/custom.mcp-video-editor/bin/editor_ctl.py call-batch --file /tmp/smoke-batch.json            # dry-run gate
python3 ~/workspace/custom-connectors/custom.mcp-video-editor/bin/editor_ctl.py call-batch --file /tmp/smoke-batch.json --execute  # 29/29
CHROME_PATH=~/workspace/tools/chromium/chromium-1255/chrome-linux64/chrome \
  node ~/workspace/skill-installs/explainer-video/core/cli.mjs render \
  ~/workspace/mcp-video-editor/samples-custom/madeforward-intro.html \
  --aspect 16:9 --out /tmp/smoke-explainer.mp4 --silent   # 25.4s
python3 ~/workspace/custom-connectors/custom.mcp-video-editor/publish/publish_ctl.py plan  --manifest ~/workspace/proactivity/seo-explainer-publish/manifest-long-16x9.json
python3 ~/workspace/custom-connectors/custom.mcp-video-editor/publish/publish_ctl.py queue --manifest ~/workspace/proactivity/seo-explainer-publish/manifest-teaser-9x16.json --execute  # blocked_unapproved
python3 ~/workspace/mcp-video-editor/kaggle/job_runner.py ~/workspace/mcp-video-editor/kaggle/manifest.example.json  # dry-run
```

## MadeForwardCo Remotion intro (2026-12-19)

- New real Remotion composition `MadeForwardIntro` at
  `samples/remotion-madeforward-intro/` (React, 450 frames, 1920×1080@30):
  M-arrow draw-on, kinetic motto "We Build What Makes Business Move
  Forward", services chips (Local SEO / Websites / Automation / Virtual
  Assistants), niche ticker (HVAC / Plumbing / Pest Control / Roofing),
  closing lockup. Brand navy `#092742`, off-white `#FEFFFA`, lime `#D7E600`.
  Reused Remotion 4.0.550 install via `node_modules` symlink to
  `samples/remotion-smoke/`; no new download.
- Rendered through editor `render_project --execute` via connector
  `call-batch` (create → open → render → delete throwaway OpenCut project;
  final task `render_eE3TJ2oCzbvV`, phase=complete). Final render wall time
  **129s** for 15s video (two earlier passes 152s/132s were timing-polish
  iterations; first attempt also proved create_project alone does not open
  the project — open_project is required before render).
- Voiceover: built-in English TTS (speed 112, 13.01s), delayed 0.8s and
  muxed with ffmpeg after the Remotion render. Honest split: visuals are
  100% Remotion via editor render_project; audio mux is ffmpeg.
- Deliverable `~/workspace/your_files/madeforward-remotion-intro.mp4`:
  ffprobe h264 + AAC, 1920×1080, 30fps, **15.000s**, 5,840,942 B,
  mean volume -20.3 dB / max -1.6 dB. Poster frames at 2s/7s/13s visually
  checked (logo+wordmark, services, closing lockup clean).
- License reminder: personal use free; MadeForwardCo agency production
  (5 people) needs Remotion Company License (see licensing note above).

## Blink-frame debug + fix (2026-12-19, Jojo spotted it)

- Jojo was right: frame-by-frame luminance scan of
  `madeforward-remotion-intro.mp4` found single-frame YAVG drops >3 at
  frames 203, 233, 265, 328, 408, 425, 435, 439 (plus a smaller dip at
  34). Extracted frames show tiled/repeated background blocks with content
  missing — baked into the render, not a player issue. Same frames in the
  silent source, so not the audio mux or final encode.
- Root cause: Remotion's default parallel render tabs in headless Chromium
  occasionally screenshot a frame before compositor tiles finish painting
  (the composition's layered radial-gradient background + dotted grid +
  drop-shadow makes tile paint expensive). Result: one tiled-background
  frame, then recovery next frame — the visible "blink2".
- Fix (clone only, unpushed): `src/render/backends.ts` now passes
  `--concurrency=1` by default (override
  `MCP_VIDEO_REMOTION_CONCURRENCY`), and the composition background got
  explicit `backgroundRepeat: no-repeat` / `backgroundSize: 100% 100%`.
  `npm run verify` still 37/37.
- Re-rendered through editor `render_project` (task
  `render_VDXGHj2TdDQu`, 116s wall, full Chromium not headless shell),
  voice muxed, final encode standard yuv420p BT.709 limited range,
  48kHz stereo AAC, faststart.
- Verification: luminance scan of final v2 — **zero** single-frame drops
  even at the stricter >1.5 YAVG threshold (was 8 drops >3). Contact
  sheet of all 9 former blink frames visually clean:
  `exports/madeforward-v2-blink-contact-sheet.jpg`.
- Deliverable `~/workspace/your_files/madeforward-remotion-intro-v2.mp4`:
  1920x1080, 15.000s, h264 yuv420p BT.709 + AAC 48kHz stereo,
  4,690,281 B, sha256
  84b343c792b1c29ebf076c29d51a7aaa089d2aa8815e865959b58f86b54c13f0.
  Full decode clean. Trade-off: concurrency=1 renders slower on long
  videos; raise the env var only on a proven setup and re-run the
  luminance scan after.

## Full debug + smoke pass (2026-12-19 21:05 Asia/Dubai, after blink fix)

Standard: quality over speed, verify before ship, luminance blink scan gate
(single-frame YAVG drop >3 with recovery) on every delivered video.

| Check | Result |
|---|---|
| Repo `npm run verify` (typecheck+build+smoke) | PASS 37/37 |
| Connector doctor | PASS ok=true, node v24.22.1, built, ffmpeg present |
| list-tools | PASS 59 tools |
| Connector stub tests | PASS all |
| Live tool batch (18 steps, throwaway project) | 17/18 first pass; delete_project correctly refused without `confirm:true`, then deleted with confirm — project file gone. Effects 45, shots 14, export profiles 5 |
| Dry-run gate (batch without --execute) | PASS not sent |
| Remotion short render via editor render_project, concurrency=1 | PASS 87s wall, 3.000s 1920x1080 h264, blink scan 90 frames 0 drops |
| Explainer short render | PASS 52s, 10.000s 1920x1080 h264, blink scan 300 frames 0 drops |
| Publish plan + queue --execute (unapproved manifest) | PASS plan ok; every platform `blocked_unapproved`; publish stub tests ALL PASSED |
| Kaggle pack | PASS notebook JSON ok, job_runner compiles, dry-run manifest ok |

### Blink scan — all delivered videos

| Video | Duration | Frames | Drops >3 |
|---|---|---|---|
| madeforward-remotion-intro.mp4 (v1, superseded) | 15.0s | 450 | 8 (203,233,265,328,408,425,435,439) |
| madeforward-remotion-intro-fixed.mp4 (re-encode of v1, superseded) | 15.0s | 450 | 8 (same frames) |
| madeforward-remotion-intro-v2.mp4 | 15.0s | 450 | 0 |
| mcp-video-editor-setup-tutorial.mp4 | 231.9s | 6955 | 0 |
| seo-fundamentals-explainer-4min.mp4 | 239.0s | 7169 | 0 |
| seo-loop-teaser-9x16.mp4 | 55.2s | 1655 | 0 |
| sample-hvac-short-cycle-9x16.mp4 / -v2 | 15.0 / 16.3s | 450 / 489 | 0 / 0 |
| sample-madeforward-intro-16x9.mp4 / -v2 | 10.0 / 12.3s | 300 / 370 | 0 / 0 |
| sample-pest-termite-signs-9x16.mp4 / -v2 | 15.0 / 17.2s | 450 / 516 | 0 / 0 |

Only the superseded Remotion v1 (and its re-encode) carries blink frames;
v2 is the deliverable. No re-renders needed.

### Remaining ranked issues (no new bugs found this pass)

1. `export_project` is a queued stub — records task, creates no file
   (`src/tools/export.ts:141-204`). Use `render_project` for real renders.
2. Motion/HyperFrames mismatch: `create_video` writes HyperFrames
   `index.html` (`src/tools/generation.ts:358`) but engine `motion` maps to
   Remotion in `src/render/backends.ts:95`; HyperFrames runtime uninstalled/
   untested, `buildHyperframesArgs` is bare `["render"]` (backends.ts:72-74).
3. BYOK voice (`generate_voice`, OpenAI/ElevenLabs, `src/tools/voice.ts:25`)
   untested live — needs Jojo's own key; dry-run path verified in code.
4. GUI-bound: CapCut app + Blender live bridge untestable on this VM;
   Blender `-b` engine present but no Blender installed here.
5. Remotion output still yuvj420p full-range from renderer; final deliverables
   need the standard re-encode (yuv420p BT.709, 48kHz stereo, faststart).
6. Local fixes in `src/render/backends.ts` remain unpushed (clone only).

No commit/push, no API keys, nothing posted.
