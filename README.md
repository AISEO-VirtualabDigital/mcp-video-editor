<div align="center">

# 🎬 mcp-video-editor

**Your AI agent gets a video timeline.**
59 MCP tools to edit in CapCut, OpenCut & Blender — dry-run safe by default.

> ## ⛔ I DON'T ACCEPT ANY CONTRIBUTORS
>
> **Due to massive hacking / security issues, this project does NOT accept external contributions or pull requests.** PRs will be closed without review. Bug reports via Issues are welcome; code contributions are not.
>
> Forks are allowed **only under the AGPL-3.0 terms** below — if you modify it or run a modified version as a network service, you must publish your corresponding source code.

[![CI](https://github.com/AISEO-VirtualabDigital/mcp-video-editor/actions/workflows/ci.yml/badge.svg)](https://github.com/AISEO-VirtualabDigital/mcp-video-editor/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/AISEO-VirtualabDigital/mcp-video-editor?style=flat&logo=github)](https://github.com/AISEO-VirtualabDigital/mcp-video-editor/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/AISEO-VirtualabDigital/mcp-video-editor?style=flat&logo=github)](https://github.com/AISEO-VirtualabDigital/mcp-video-editor/forks)
[![Last commit](https://img.shields.io/github/last-commit/AISEO-VirtualabDigital/mcp-video-editor)](https://github.com/AISEO-VirtualabDigital/mcp-video-editor/commits/main)
[![Open issues](https://img.shields.io/github/issues/AISEO-VirtualabDigital/mcp-video-editor)](https://github.com/AISEO-VirtualabDigital/mcp-video-editor/issues)
[![Top language](https://img.shields.io/github/languages/top/AISEO-VirtualabDigital/mcp-video-editor)](https://github.com/AISEO-VirtualabDigital/mcp-video-editor)
[![Repo size](https://img.shields.io/github/repo-size/AISEO-VirtualabDigital/mcp-video-editor)](https://github.com/AISEO-VirtualabDigital/mcp-video-editor)
![MCP tools](https://img.shields.io/badge/MCP_tools-59-092742)
![Editors](https://img.shields.io/badge/editors-CapCut_·_OpenCut_·_Blender-D7E600)
[![License: AGPL v3](https://img.shields.io/badge/license-AGPL--3.0--only-blue)](./LICENSE)
![Node](https://img.shields.io/badge/node-%E2%89%A518-green)
![Dry-run safe](https://img.shields.io/badge/dry--run-safe_by_default-brightgreen)

[Getting Started](./docs/GETTING-STARTED.md) · [Samples](./samples/README.md) · [Tool Reference](./docs/TOOLS.md) · [Kaggle Offload](./kaggle/README.md) · [Publish Design](./PUBLISH-MODULE-DESIGN.md)

![MCP Video Editor UX/UI — avatar + explainer studio prototype, dry-run timeline](./docs/assets/ux-ui.png)

*UX/UI prototype: avatar panel, explainer preview with captions, multi-track timeline, inspector, render queue and MCP call log. Dry-run by default.*

</div>

## What's inside

| Area | What's in it |
| --- | --- |
| **59 MCP tools** | Projects, timeline & clips, text/captions, transitions/effects, audio, export/render, generation, shot library, voice, effects catalog, timeline XML, inspect/query — all `dryRun: true` by default |
| **Editors** | CapCut (`draft_content.json`), OpenCut (project JSON), Blender (live VSE bridge + headless `blender -b` render) |
| **Render paths** | `render_project` via Remotion (verified, concurrency=1, blink-scan gate), Blender, coded-motion + ffmpeg (license-free default) |
| **Explainer samples** | 4-min SEO fundamentals explainer, non-technical setup tutorial, 9:16 shorts/teaser — source in [`samples/`](./samples/README.md) |
| **Kaggle offload** | Batch job runner for explainer/Blender/ffmpeg renders on free Kaggle GPU — see [`kaggle/`](./kaggle/README.md) |
| **Publish scaffold** | Approval-gated parallel posting design (YouTube, Threads, LinkedIn, FB/IG; TikTok draft, Reddit/Quora manual) — scaffold, nothing auto-posts |
| **BYOK / license** | Bring your own API keys for voice providers; Remotion is optional bring-your-own-license, core editor is AGPL-3.0-only open source |

### Sample output

| SEO explainer (3:59, 16:9) | Remotion brand intro (15s) | Teaser (9:16) |
| --- | --- | --- |
| ![SEO fundamentals explainer](./docs/assets/sample-seo-explainer.jpg) | ![MadeForwardCo Remotion intro](./docs/assets/sample-remotion-intro.jpg) | ![SEO loop teaser 9:16](./docs/assets/sample-teaser-9x16.jpg) |
| Coded avatar + motion graphics, voiceover, burned captions | M-arrow draw-on, kinetic motto, spring animation | Vertical cut for Shorts/Reels/TikTok |

## Contents

- [What it does](#what-it-does)
- [Architecture](#architecture)
- [Samples](#samples)
- [Documentation](#documentation)
- [Verified render path, Kaggle offload & publishing](#verified-render-path-kaggle-offload--publishing-2026-12-19)
- [Limitations & notes](#limitations--notes)
- [License](#license)


Connects to **Cursor**, **Claude Desktop**, **Codex CLI**, **Antigravity**, **OpenCode**, **KiloCode**, **Qwen Code**, and **ZCode CLI** over stdio.

## What it does

| Capability | Tools | CapCut | OpenCut | Blender |
| --- | --- | --- | --- | --- |
| Project management | `list_projects`, `create_project`, `open_project`, `close_project`, `save_project`, `duplicate_project`, `delete_project` | ✅ | ✅ | ✅ |
| Timeline & clips | `add_track`, `remove_track`, `add_clip`, `add_video_clip`, `split_clip`, `trim_clip`, `move_clip`, `delete_clip`, `set_clip_speed`, `set_track_volume`, `set_track_visibility` | ✅ | ✅ | ✅ |
| Text & captions | `add_text`, `update_text`, `delete_text`, `set_text_style`, `set_text_position` | ✅ | ✅ | ✅ |
| Transitions / effects | `add_transition`, `remove_transition`, `add_filter`, `add_effect`, `remove_effect`, `add_sticker`, `add_animation` | ✅ | ✅ | ✅ |
| Audio | `add_audio_clip`, `adjust_volume`, `adjust_track_volume`, `fade_in`, `fade_out`, `split_audio`, `denoise` | ✅ | ✅ | ✅ |
| Export & render | `list_export_profiles`, `set_export_params`, `export_project`, `get_render_status`, `list_render_tasks` | ✅ | ✅ | ✅ |
| Generation & rendering | `create_video`, `render_project` | ✅ | ✅ | ✅ (`blender` engine renders headless) |
| Shot library | `list_shots`, `get_shot` | ✅ | ✅ | ✅ |
| Voice synthesis | `generate_voice` | ✅ | ✅ | ✅ |
| Effects catalog | `list_effects`, `get_effect`, `apply_face_effect` | ✅ | ✅ | ✅ |
| Timeline exchange (beta) | `export_timeline_xml` | ⚠️ | ⚠️ | ⚠️ |
| Inspect / query | `get_project_state`, `get_timeline`, `get_clips`, `get_track_info`, `get_materials`, `get_texts`, `get_effects`, `get_open_project_ids` | ✅ | ✅ | ✅ (duration reported as 0) |

**59 tools total**, all of which honor `dryRun: true` by default (the safe setting).

## Architecture

```mermaid
flowchart LR
    A[AI agent<br/>Cursor · Claude · Codex · KiloCode] -->|MCP stdio, dry-run default| B[mcp-video-editor<br/>59 tools]
    B --> C[CapCut<br/>draft_content.json]
    B --> D[OpenCut<br/>project JSON]
    B --> E[Blender<br/>live VSE bridge]
    B --> F[render_project<br/>Remotion · Blender -b · ffmpeg]
    F --> G[MP4<br/>blink-scan verified]
    B -.->|batch manifest| H[Kaggle offload<br/>explainer · Blender · ffmpeg]
    B -.->|approval-gated scaffold| I[Publish<br/>YouTube · TikTok · FB · IG · Threads · LinkedIn]
```

## Samples

Real outputs, reproducible from committed scene source — see
[`samples/README.md`](./samples/README.md): 3:59 SEO explainer, 3:52 setup
tutorial, 9:16 shorts, 15s Remotion brand intro. Every sample passed decode,
ffprobe, poster-frame and luminance blink-scan checks before delivery.


## Documentation

| Doc | What it covers |
| --- | --- |
| [Getting Started](./docs/GETTING-STARTED.md) | Install on Windows or Unix, both installers, manual registration for all 8 clients, the runtime contract, env vars, troubleshooting. **Start here.** |
| [Client Setup](./docs/CLIENT_SETUP.md) | Per-client reference: config paths, exact file formats (JSON / JSONC / TOML), verification commands. |
| [Tool Reference](./docs/TOOLS.md) | All 59 tools with arguments, returns, and notes on what is experimental. |
| [Blender backend](./docs/BLENDER.md) | Live Blender VSE bridge: requirements, socket config, write-back script, strip mapping, known limits. |
| [Architecture](./docs/ARCHITECTURE.md) | Read/write data flow, the normalized `EditorProject` shape, vendor-field preservation, safety guarantees, verification. |
| [Security](./docs/SECURITY.md) | Threat model, path guards, the refusal matrix, resolved findings, residual risks. |
| [Changelog](./CHANGELOG.md) | What changed in each version, including the honest notes on what is untested. |

## What's new

### 1.3.0 — Blender backend

Still **59 tools** — Blender is a third adapter, not a new toolset.

| Area | Change |
| --- | --- |
| Editors | New `editor: "blender"` alongside `capcut` and `opencut` — all project, timeline, text, audio and inspect tools work against Blender projects |
| Bridge | Talks to the **live Blender GUI** through the Blender MCP addon socket (`BLENDER_HOST`/`BLENDER_PORT`, default `127.0.0.1:9876`) — same addon the OpenCode `blender` MCP server uses |
| Write path | `.blend` is binary with no safe external writer, so `save_project` executes a generated Python script inside Blender that rebuilds the Video Sequencer and calls `save_as_mainfile`; the pre-write file backup still happens |
| Render | New `blender` engine for `render_project`: spawns `blender -b <file>.blend -o <output> -a` (`MCP_VIDEO_BLENDER_BIN` overrides the binary) |
| Storage | Projects under `MCP_VIDEO_BLENDER_DIR` (default `~/Videos/blender-projects/`), id = filename stem, prefix `blend_` |
| Docs | New [`docs/BLENDER.md`](./docs/BLENDER.md): requirements, mapping table, known limits |

### 1.2.0 — write path, typing, onboarding

No new tools (still **59**). This release makes saves cheaper and types honest.

| Area | Change |
| --- | --- |
| CapCut writes | `material_type` resolves through one `Map` instead of a `find` per clip — O(clips + materials) instead of O(clips × materials) |
| Save path | Projects serialize **once**; an `EBUSY` retry re-runs only the file write, never `JSON.stringify` |
| Dry-run | Preview snapshots are opt-in (`MCP_VIDEO_DRY_RUN_SNAPSHOT=1`); each dry-run used to write a full copy of the project |
| OpenCut | Unmodelled vendor fields now round-trip at root/track/clip/material/text/effect level instead of being dropped |
| Types | New `src/adapters/raw.ts` guards; explicit casts 12 → 6, the two remaining are centralized vendor-root widenings |
| Tooling | `npm run smoke` (37 checks incl. the full path-guard matrix) and `npm run verify` (typecheck + smoke); new [`docs/GETTING-STARTED.md`](./docs/GETTING-STARTED.md) |

### 1.1.0 features

| Feature | Tools | Notes |
| --- | --- | --- |
| Effects catalog | `list_effects`, `get_effect`, `apply_face_effect` | 20 curated effects across face-tracked, kinetic-text, color-grade, motion, sticker and ambient categories, each tagged with `faceSafe` and a `timingHint`. `apply_face_effect` validates the id, rejects empty/inverted windows, and warns when an effect is not face-safe |
| Voice synthesis | `generate_voice` | MP3 voiceover via OpenAI (`tts-1`, `tts-1-hd`) or ElevenLabs (`eleven_multilingual_v2`), written under the export root |
| Motion render engine | `create_video`, `render_project` | Third engine alongside Remotion and HyperFrames; scaffolds a composition folder and renders through frame-stepping + ffmpeg |
| Shot library | `list_shots`, `get_shot` | Motion shot cards by category, for storyboard-style clip selection |
| New clients | — | Qwen Code and ZCode CLI configs added (`configs/qwen-config.json`, `configs/zcode-config.json`) |
| Premiere + Filmora export — **BETA, untested in-app** | `export_timeline_xml` | Writes FCP7 XML (xmeml v4), the exchange format Adobe Premiere and Wondershare Filmora both document. Nobody on this project owns either app, so a real import has never been run — treat it as experimental until someone confirms it in Premiere/Filmora |

Editor support: **CapCut, OpenCut and Blender (live bridge)**. Filmora and Adobe Premiere are not supported — see [Limitations & notes](#limitations--notes).

## How it works

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Client (Cursor / Claude / Codex / Antigravity / OpenCode / Kilo / Qwen / │
│ ZCode)                                                                   │
└───────────────────────────────────┬──────────────────────────────────────┘
                                    │ JSON-RPC 2.0 over stdio (MCP)
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ mcp-video-editor (this server, Node.js)                                  │
│   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐  │
│   │ 59 MCP tools │ → │ adapters/   │ → │ safety/     │ → │ utils/      │  │
│   │ project,     │   │ capcut.ts   │   │ backup.ts   │   │ paths.ts    │  │
│   │ timeline,    │   │ opencut.ts  │   │ validator.ts│   │ fs.ts       │  │
│   │ text, ...    │   │ facade.ts  │   │ dry-run.ts  │   │ id.ts       │  │
│   └─────────────┘   └─────────────┘   └─────────────┘   └─────────────┘  │
└──────────────┬───────────────────────────────────────────────────┬───────┘
               ▼                                                   ▼
   %LOCALAPPDATA%\CapCut\User Data\             %USERPROFILE%\Documents\OpenCut\projects\
   Projects\com.lveditor.draft\<id>\                       <id>.json
   draft_content.json
```

The server normalizes CapCut drafts, OpenCut projects, and Blender VSE dumps into a single `EditorProject` shape, mutates it in memory, and writes back via the editor-specific adapter (for Blender, a Python script executed in the live GUI). Unknown vendor fields round-trip through `raw` so nothing is lost on save.

## Safety rails

- **Dry-run by default.** Every write tool takes `dryRun: true` unless you pass `dryRun: false`. Timeline/project edits update the in-memory cache so the AI can immediately query the new state, but do not write the editor project. Preview snapshots of dry-run state are off by default — set `MCP_VIDEO_DRY_RUN_SNAPSHOT=1` to cache them under `MCP_VIDEO_CACHE_DIR`.
- **Backups before writes and deletes.** When `dryRun=false`, an existing target is backed up before overwrite; `delete_project` backs up the entire project file/folder before removal. Backups are never auto-deleted.
- **Schema validation.** Reads validate the vendor file shape; writes validate the normalized project (clip overlap, dangling material references, negative durations, etc.) and refuse on violation.
- **Destructive ops require explicit confirmation.** `delete_project` requires `confirm: true` or it refuses.
- **Atomic writes.** All disk writes go through `tmp file + rename` so a crashed write never leaves a half-written draft. The payload is serialized once, the temp file is written through a single handle, and only the final rename touches `draft_content.json` — the narrowest lock window available, since CapCut's folder lock is the thing that produces `EBUSY`.
- **Close CapCut before a physical write.** CapCut holds handles on its draft folder while running. Writes retry on `EBUSY` with backoff, but a save that lands mid-render can still lose — close CapCut first.

## Quick start (Windows)

> New here? [`docs/GETTING-STARTED.md`](./docs/GETTING-STARTED.md) is the full walkthrough — prerequisites, both installers, manual registration for all 8 clients, and the safety constraints explained.

```powershell
# 1. Clone or copy this folder somewhere, e.g. C:\Users\you\mcp-video-editor
cd C:\Users\you\mcp-video-editor

# 2. Install + build
npm install
npm run build

# 3. Run the installer — it writes configs into all 6 JSON/TOML clients
#    (Qwen Code and ZCode are printed as manual-merge targets)
pwsh -File scripts/install-windows.ps1
# Or install for just Cursor + Claude:
pwsh -File scripts/install-windows.ps1 -Clients "cursor,claude"
```

Then restart each AI client. You'll see `video-editor` listed in the client's MCP panel.

## Quick start (macOS / Linux / WSL)

```bash
cd ~/mcp-video-editor
npm install
npm run build
bash scripts/install-unix.sh
# Or: bash scripts/install-unix.sh --clients cursor,claude
```

## Manual client setup

If you'd rather wire up clients by hand, copy the relevant snippet from [`configs/`](./configs) into each client's expected config location:

| Client | Config path | Template |
| --- | --- | --- |
| Cursor | `%USERPROFILE%\.cursor\mcp.json` | [`configs/cursor-mcp.json`](./configs/cursor-mcp.json) |
| Claude Desktop | `%APPDATA%\Claude\claude_desktop_config.json` | [`configs/claude-desktop-config.json`](./configs/claude-desktop-config.json) |
| Codex CLI | `%USERPROFILE%\.codex\config.toml` | [`configs/codex-config.toml`](./configs/codex-config.toml) |
| Antigravity | `%USERPROFILE%\.gemini\config\mcp_config.json` | [`configs/antigravity-mcp_config.json`](./configs/antigravity-mcp_config.json) |
| OpenCode | `%USERPROFILE%\.config\opencode\opencode.json` | [`configs/opencode.json`](./configs/opencode.json) |
| KiloCode | `%USERPROFILE%\.config\kilo\kilo.jsonc` | [`configs/kilo-kilo.jsonc`](./configs/kilo-kilo.jsonc) |
| Qwen Code | `%USERPROFILE%\.qwen\settings.json` | [`configs/qwen-config.json`](./configs/qwen-config.json) |
| ZCode CLI | `%USERPROFILE%\.zcode\cli\setting.json` | [`configs/zcode-config.json`](./configs/zcode-config.json) |

Qwen Code and ZCode keep other settings in those same files, so **merge** the `mcpServers` / `mcp.servers` block into the existing file instead of overwriting it. The installers skip both clients for that reason and print the merge target instead.

Replace `YOUR_USERNAME` in the snippets with your Windows username (the installer does this for you). The Qwen and ZCode snippets above are Windows-shaped; on macOS/Linux swap the `C:\\Users\\...` paths for real ones.

## Environment variables

Override default locations if you keep your projects elsewhere.

| Variable | Default (Windows) | Purpose |
| --- | --- | --- |
| `MCP_VIDEO_BACKUP_DIR` | `%USERPROFILE%\.mcp-video-editor\backups` | Where backups live |
| `MCP_VIDEO_EXPORT_DIR` | `%USERPROFILE%\Videos\mcp-video-editor` | Where renders + task JSONs are written |
| `MCP_VIDEO_CACHE_DIR` | `%USERPROFILE%\.mcp-video-editor\cache` | Dry-run preview snapshots |
| `OPENCUT_PROJECTS_DIR` | `%USERPROFILE%\Documents\OpenCut\projects` | OpenCut project root |
| `MCP_VIDEO_BLENDER_DIR` | `~/Videos/blender-projects` | Blender `.blend` project root |
| `MCP_VIDEO_BLENDER_BIN` | `blender` | Blender binary used by the `blender` render engine |
| `BLENDER_HOST` / `BLENDER_PORT` | `127.0.0.1` / `9876` | Blender MCP addon socket for the live bridge |
| `OPENAI_API_KEY` | — | Required by `generate_voice` with `provider: "openai"` |
| `ELEVENLABS_API_KEY` | — | Required by `generate_voice` with `provider: "elevenlabs"` |

## Sample output

Two Blender-made samples live in [`samples/`](./samples) — both produced by the `blender` engine path (EEVEE, 1800 frames @ 30 fps, 1080×1920):

| File | What it is |
| --- | --- |
| [`samples/final_mcp_tutorial_60s.mp4`](./samples/final_mcp_tutorial_60s.mp4) | Finished 60 s mcp-video-editor tutorial — final export (42 MB) |
| [`samples/master_raw_blender_render.mp4`](./samples/master_raw_blender_render.mp4) | Raw Blender VSE render straight out of `blender -b -a`, before post (30 MB) |

Build script: `blender -b --factory-startup -P build_tutorial.py` (EEVEE; Cycles 64sp was ~35 s/frame on the build machine).

## Sample conversation

After wiring up Cursor, in Agent mode:

> **You**: "Open my latest CapCut draft, add a 2-second text overlay saying 'Hello from Cursor' at the start, and save it."
>
> **Cursor** (calls `list_projects` → `open_project` → `add_text` → `save_project`):
> ✓ Opened CapCut project "My First Edit" (id=draft_abc123, duration=12_345_000us, 3 tracks, 8 materials).
> ✓ [DRY-RUN] Add text "Hello from Cursor". In-memory cache updated; NOT written to disk. Use save_project to persist.
> ✓ Would you like me to actually persist these changes? (Pass `dryRun: false`.)
>
> **You**: "Yes, persist it."
>
> **Cursor** (calls `save_project` with `dryRun: false`):
> ✓ Saved CapCut project "My First Edit" (3 tracks) to %LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft\draft_abc123\draft_content.json (backup: %USERPROFILE%\.mcp-video-editor\backups\2026-10-26\...\draft_content.json.abc123.bak)

## Project layout

```
mcp-video-editor/
├── src/
│   ├── index.ts                 # Entry point
│   ├── server.ts                # MCP server setup + tool registration
│   ├── tools/                   # 59 tools across 11 tool modules
│   │   ├── index.ts              # Tool registry
│   │   ├── project.ts           # list/create/open/close/save/duplicate/delete
│   │   ├── timeline.ts          # tracks, clips, splits, trims, speed, volume, visibility
│   │   ├── text.ts              # text overlays, styling, positioning
│   │   ├── effects.ts           # transitions, filters, effects, stickers, animations, effect catalog
│   │   ├── audio.ts             # audio clips, fade in/out, denoise
│   │   ├── export.ts            # export profiles, render queue, status polling
│   │   ├── generation.ts        # create_video, render_project (Remotion / HyperFrames / motion / blender)
│   │   ├── shots.ts             # motion shot library
│   │   ├── voice.ts             # generate_voice (OpenAI / ElevenLabs TTS)
│   │   ├── exchange.ts          # export_timeline_xml (Premiere / Filmora)
│   │   └── inspect.ts           # read-only project state queries
│   ├── data/
│   │   ├── effects.ts           # 20-effect catalog with face-safety + timing hints
│   │   └── shots.ts             # motion shot cards
│   ├── export/
│   │   └── xmeml.ts             # FCP7 XML (xmeml v4) builder for Premiere + Filmora
│   ├── render/
│   │   └── backends.ts          # Remotion / HyperFrames / motion render spawning
│   ├── tts/
│   │   └── backends.ts          # OpenAI + ElevenLabs speech synthesis
│   ├── adapters/
│   │   ├── types.ts             # EditorProject normalized shape
│   │   ├── capcut.ts            # CapCut draft_content.json reader/writer
│   │   ├── opencut.ts           # OpenCut project JSON reader/writer
│   │   ├── blender.ts           # Blender VSE dump + Python write-back script builder
│   │   ├── blender-client.ts    # Socket client to the Blender MCP addon
│   │   └── facade.ts            # Unified open/save/list/create
│   ├── safety/
│   │   ├── backup.ts            # Pre-write file backups
│   │   ├── validator.ts         # Schema validation
│   │   └── dry-run.ts           # Dry-run executor
│   ├── notifications/
│   │   └── events.ts            # Render + project-change event bus
│   └── utils/
│       ├── paths.ts             # Windows path resolution
│       ├── fs.ts                # Atomic JSON writes, retry-on-EBUSY
│       └── id.ts                # uid, time formatters
├── configs/                     # Client config snippets (one per AI client)
├── scripts/
│   ├── install-windows.ps1      # Windows installer
│   ├── install-unix.sh          # macOS/Linux fallback
│   └── smoke.mjs                # 37-check end-to-end smoke test
└── docs/
    ├── GETTING-STARTED.md
    ├── ARCHITECTURE.md
    ├── TOOLS.md
    └── CLIENT_SETUP.md
```

## Development

```bash
npm install          # install deps
npm run build        # tsc -> dist/
npm run typecheck    # tsc --noEmit
npm run dev          # run via tsx (no build step)
npm run inspect      # launch with MCP inspector (requires npx mcp-inspector)
npm run smoke        # build + 37-check end-to-end smoke test (throwaway sandbox)
npm run verify       # typecheck, then smoke
```

CI runs typecheck + build + smoke on Node 18, 20 and 22 for every push to `main` and every PR (`.github/workflows/ci.yml`).

Smoke-test the server locally:

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"0.0.0"}}}' \
  | node dist/index.js
```

You should see a JSON-RPC response with `serverInfo: { name: "mcp-video-editor", version: "2.0.1" }`.

## Verified render path, Kaggle offload & publishing (2026-12-19)

- **Remotion render verified end-to-end** through `render_project`: engine package name, entry file, project-root cwd, `--concurrency=1` default (parallel headless-Chromium tabs can bake single-frame tiled-background "blink" frames; raise via `MCP_VIDEO_REMOTION_CONCURRENCY` only on a proven setup and re-run a luminance blink scan), optional `MCP_VIDEO_CHROME_PATH` to reuse an existing Chromium. Quality over speed: longer render beats a corrupted-looking video.
- **Explainer samples proven**: coded-motion explainer scenes with voiceover + burned captions (15s shorts, 3:59 SEO fundamentals, 3:52 non-technical setup tutorial) rendered via headless Chromium + ffmpeg, timelines built through this editor's tools. Merge tools (`explainer_render`, avatar jobs) are proposed, not yet in the 59 tools.
- **Kaggle offload**: [`kaggle/`](./kaggle/README.md) batch job runner (manifest + assets in, MP4 out) for explainer/Blender/ffmpeg renders. Kaggle is a batch runner, not a persistent MCP server; CapCut GUI and live bridges stay local.
- **Publish module (scaffold/design)**: [`PUBLISH-MODULE-DESIGN.md`](./PUBLISH-MODULE-DESIGN.md) — parallel posting design for YouTube/TikTok/Facebook/Instagram/Threads/LinkedIn with dry-run default and per-platform approval gate. Nothing is connected or posted by default; Reddit/Quora are manual-first.
- **Bring your own keys/license**: voice providers are BYOK (OpenAI/ElevenLabs). Remotion is optional — if you use the Remotion feature, bring your own Remotion license for your team size; the core editor is AGPL-3.0-only open source and the default coded-motion + ffmpeg pipeline needs no extra license fee.
- **Honest limits**: `export_project` is a queued stub (use `render_project`); HyperFrames engine untested and `create_video` scaffolds HyperFrames HTML while `motion` maps to Remotion; CapCut/Blender bridges are GUI-bound; LongCat avatar is remote-GPU only, not bundled and not local on small GPUs. Smoke results: [`SMOKE-TEST-REPORT.md`](./SMOKE-TEST-REPORT.md).


## Limitations & notes

- **CapCut has no official API.** This server reads/writes CapCut's `draft_content.json` directly. CapCut must be **closed** (or at least not actively editing the same draft) when you call `save_project` with `dryRun: false`, otherwise the file may be locked — the server retries 3× on `EBUSY` but may still fail.
- **CapCut version drift.** CapCut changes its draft schema across versions. The adapter preserves unknown fields via `raw` at both the document root and per track/clip/material/text/effect node, so round-tripping older drafts is generally safe — but a field CapCut adds that lands outside a node we recognize still has no home, and a version that renames existing fields outright will read as missing data.
- **OpenCut schema.** OpenCut's project format is still evolving. The adapter tolerates both flat `tracks` and nested `timeline.tracks` shapes; the writer always emits the flat form (OpenCut ≥ 0.5).
- **Blender needs the live GUI.** The bridge talks to the Blender MCP addon socket, which refuses to serve in `blender -b` background mode — so editing requires Blender open with the addon running. `open_project` replaces the scene in the GUI (the current file is saved first if it has a path); unsaved work in a never-saved scene would be lost. `save_project` rebuilds the sequencer from scratch, so Blender-side edits without a normalized equivalent (retiming keys, effect stacks beyond volume/mute) survive only as `raw` metadata, not as live strips. Strip modifiers and clip speed are read but not re-applied on write. `list_projects` reports duration `0`. See [`docs/BLENDER.md`](./docs/BLENDER.md).
- **Export is not actually rendering.** `export_project` records a queued request and emits a queued `renderProgress` notification, but no renderer is connected and no video file is created. `render_project` is the backend-driven render path that spawns a real renderer (`npx remotion render` or `npx hyperframes render`; the `motion` engine renders through Remotion's frame-stepping plus ffmpeg). A future backend must integrate with CapCut or OpenCut before export tasks can advance beyond queued.
- **CapCut and OpenCut are the editors this server reads and writes natively; Blender goes through the live GUI bridge. Premiere and Filmora are NOT supported yet — the export is beta.** `export_timeline_xml` produces FCP7 XML, the format both editors document, but a real import has never been tested because we do not have Premiere or Filmora installed. Output is XML-valid and unit-tested; whether Premiere/Filmora swallow it is unconfirmed. Do not rely on it for paid work until that is verified.
- **Native Premiere/Filmora support does not exist.** Premiere has no editable project file (it needs a running app plus a UXP/CEP plugin bridge) and Filmora's `.wfp` is undocumented. Both are separate architecture, not an adapter tweak.
- **xmeml drops things.** Text overlays, stickers, generic effects, transitions and speed ramps do not survive the exchange format; `export_timeline_xml` lists exactly what it skipped in its warnings. Audio is exported at 48 kHz with clip volume mapped to an Audio Levels filter.
- **`generate_voice` needs credentials and network.** It calls OpenAI or ElevenLabs directly; with `dryRun: true` (the default) nothing is synthesized.
- **`apply_face_effect` writes timeline data, not pixels.** It appends an `effect:<id>` entry (window + catalog metadata incl. `faceSafe`) to the project, so the editor or renderer still has to draw the effect. No face-tracking model runs in this server.
- **No UI automation.** If you need to drive CapCut's GUI (open menus, click filters), pair this server with a UI-automation layer (AutoHotkey on Windows).

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for what changed in each release (current: 2.0.1 — AGPL-3.0 license, no external contributors; 2.0.0 verified Remotion render, blink-scan gate, samples, Kaggle offload, publish scaffold).

## Ownership

- [AISEO-VirtualabDigital](https://github.com/AISEO-VirtualabDigital) — sole project owner. AI coding agents work under the owner's direction only. **No external contributors are accepted** — see [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

**GNU Affero General Public License v3.0 only (AGPL-3.0-only)** — see [`LICENSE`](./LICENSE).

Copyright (C) 2026 Joseph Rainer Miro / VirtuaLab Digital.

What this means in plain words:

- **Commercial use is allowed** under the AGPL terms — you may use, modify, and even charge for copies or support.
- **Copyleft / network use:** if you distribute a modified version, **or let people interact with a modified version over a network** (hosted service, SaaS, API), you must offer those users the **complete corresponding source code** of your modified version under AGPL-3.0. No closed-source reselling, no hiding modifications behind a server.
- **No external contributors:** due to massive hacking / security issues, pull requests and code contributions are not accepted (see notice at the top and [`CONTRIBUTING.md`](./CONTRIBUTING.md)). Forks must follow AGPL-3.0.
- **Prior versions:** copies of v2.0.0 and earlier obtained under the MIT License remain MIT for those copies — the AGPL change applies from v2.0.1 onward and cannot revoke MIT rights already granted.
- **Remotion is separate:** the optional Remotion render feature is bring-your-own-license — if you use it, carry your own Remotion license for your team size. The default coded-motion + ffmpeg pipeline needs no extra license fee.
- **Third-party samples:** explainer sample scenes were inspired by / adapted with the MIT-licensed [doorlessai/explainer-video](https://github.com/doorlessai/explainer-video); MIT attribution for that upstream work is retained where applicable. Third-party dependencies keep their own licenses.
