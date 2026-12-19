# MCP Video Editor — Kaggle offload report (2026-12-19)

Jojo's confirmed steps (2026-12-19 16:09 Asia/Dubai): finish cloning
explainer-video and mcp-video-editor, check them out, run the static
SkillSpector scan on explainer-video, inspect both repos' source/package
files — no npm install, no running their code.

## Clones (done, pinned)

| Repo | Path | Commit |
| --- | --- | --- |
| doorlessai/explainer-video | `~/workspace/skill-installs/explainer-video/` | `47369c4ae24036b039a5edf14ee260b03a516355` |
| AISEO-VirtualabDigital/mcp-video-editor | `~/workspace/mcp-video-editor/` | `b23b68024d06d55fba596ca71d122b5d48f5e6e0` |

Partial clones from the previous attempt were gone; fresh shallow clones
were made and checked out. Nothing npm-installed, no third-party code run,
nothing committed/pushed.

## SkillSpector scan — PASS WITH CAUTIONS (2026-12-19)

Jojo confirmed the scan step in plain words 2026-12-19 16:15 Asia/Dubai.
Static `--no-llm` SkillSpector v2.13.7 over the pinned clone
(`47369c4`), full-repo run plus chunked core/skills/styles runs (full run hit
byte limits: docs/ gallery is 103M; chunked runs cover all executable surface
with zero entirely-uninspected files). Full report:
`~/workspace/skill-installs/scan-reports/explainer-video/SCAN.md`
(raw: scan.json, scan-core.json, scan-skills.json, scan-styles.json).

- Counts: full 97 (48 HIGH/49 MEDIUM); core 59 MEDIUM, 0 HIGH/CRITICAL;
  skills 4 MEDIUM; styles 36 (3 HIGH/33 MEDIUM). Scanner headline 93/CRITICAL/
  DO_NOT_INSTALL is coverage-driven; source verification overrides it.
- All 51 HIGHs verified false positives/designed: 28 `.git/` metadata, 20
  docs/ gallery JS (runtime copies + vendored three.js MIT), 3 YARA hits inside
  base64 `data:image` payloads in style demos.
- No eval/Function, no curl|sh, no postinstall. Deps lockfile-pinned:
  playwright-core 1.65.2 + three 0.170.0. **playwright-core downloads no
  browser** — render needs a system Chrome/Chromium (CHROME_PATH); this VM
  has none, so a test render needs a browser provisioned or runs on Jojo's
  machine/Kaggle.
- Cautions: do not install the shipped SKILL.md verbatim (sponsor steering:
  OpenSpeaker referral + Renoise UTM fallback instructions + unprompted
  clone/npm bootstrap); README sponsor placements and channel-name styles
  stay out of client-facing output; never run its `npx` one-liners; leave
  OPENSPEAKER_API_KEY/GITHUB_TOKEN unset for renders.
- Nothing installed or run. Next approval would cover `npm ci` from the
  pinned clone + one timed 9:16 test render, with the Chrome/Chromium source
  named in that approval.

## Editor inspection (plain file reading only)

- `mcp-video-editor` v1.3.0, MIT, Node `>=18`, TypeScript, MCP stdio server,
  59 tools. Runtime deps only: MCP SDK, zod, nanoid, fast-xml-parser.
- Adapters: CapCut draft JSON, OpenCut project JSON, Blender live bridge
  (GUI addon socket 127.0.0.1:9876; addon refuses background mode).
- `render_project` spawns backend renderers (Remotion/HyperFrames via npx,
  Blender via headless `blender -b`). `export_project` is a queued-request
  stub — no video rendered. TTS via OpenAI/ElevenLabs API keys.
- Headless-safe: project JSON read/write, timeline edits, XML export,
  Remotion/HyperFrames/Blender-`-b` renders, ffmpeg stitch.
  GUI-bound: CapCut app itself, Blender live VSE bridge.
- explainer-video v4.0.0, MIT, deps `playwright-core` + `three`;
  render/readcheck/serve/mcp scripts; 132 style templates. Install would
  pull a headless browser — separate approval, after scan.

## Kaggle compatibility matrix

Kaggle free (checked 2026-12-19): T4 x2 (two separate 16GB cards, not
32GB), ~30 GPU-hours/week, 12-hour sessions, 4 CPU/29GB RAM, 20GB saved
output `/kaggle/working`. P100 retired 2026-09-15.

| Job | Fits Kaggle | Notes |
| --- | --- | --- |
| Explainer render | ✅ | headless Three.js/Canvas |
| Blender render (`-b`) | ✅ | batch shots + stitch |
| ffmpeg stitch/transcode | ✅ | |
| Remotion/HyperFrames render | ⚠️ likely | headless Chrome on Kaggle untested; verify in first run |
| LongCat avatar 13.6B | ❌ | INT8 ~24–32GB VRAM (secondary), T4 no BF16/FA2, weights vs 20GB limit → rented/hosted GPU |
| CapCut GUI / Blender live bridge | ❌ | GUI-bound, stays local |
| MCP server | ❌ | stdio, no inbound; only render jobs offload |

## Kaggle pack (our own code, validated)

`~/workspace/mcp-video-editor/kaggle/`:
- `mcp-video-editor-kaggle.ipynb` — env checks, pinned clones, manifest,
  dry-run, execute (commented), output listing. JSON validated.
- `job_runner.py` — manifest runner, dry-run default, rejects
  longcat/avatar/capcut kinds. `py_compile` OK. Not executed.
- `manifest.example.json`, `README.md`.

## Jojo's Kaggle steps

1. One legitimate Kaggle account; enable GPU (T4 x2) + internet in notebook.
2. Upload notebook + `job_runner.py`; attach assets as a dataset/input.
3. Run env-check + clone cells; edit manifest argv/paths.
4. Dry-run first; then uncomment execute. Watch 20GB output limit.
5. Download MP4s from `/kaggle/working/out`; drop onto the local timeline.

## Next approvals needed

1. Plain-words confirmation to run the static SkillSpector scan over the
   explainer-video clone (execution-risk block), then source-verify findings.
2. Only after scan PASS: npm install + one local 9:16 test render, timed.
3. Kaggle first run is Jojo's (his account/quota); report render times back.
