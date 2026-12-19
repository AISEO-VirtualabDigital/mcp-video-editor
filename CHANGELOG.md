# Changelog

All notable changes to this project. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); versions follow semver.

## [2.0.1] — 2026-12-19

License + contribution-policy release. No tool changes; still 59 tools.

### Changed

- **License: MIT → AGPL-3.0-only.** The core editor is now licensed
  under the GNU Affero General Public License v3.0 only (see
  `LICENSE`). Commercial use remains allowed under AGPL terms, but
  anyone distributing a modified version — or letting people interact
  with a modified version over a network — must offer the complete
  corresponding source code under AGPL-3.0. No closed-source
  reselling. Copies of v2.0.0 and earlier obtained under MIT remain
  MIT for those copies; AGPL applies from v2.0.1 onward.
- **No external contributors.** Due to massive hacking / security
  issues, pull requests and code contributions are not accepted
  (README notice + `CONTRIBUTING.md`). Bug reports via Issues remain
  welcome. Forks only under AGPL-3.0 terms.
- Remotion remains optional bring-your-own-license; explainer sample
  attribution to MIT-licensed doorlessai/explainer-video retained.

## [2.0.0] — 2026-12-19

The verified-render release. Still **59 tools** — v2 is about renders
you can trust, samples that prove long format, and honest scaffolds
for offload and publishing.

### Fixed

- **`render_project` (Remotion) could never render.** The backend
  spawned `npx render` with the engine package name missing, omitted
  the entry file, and ran from the wrong directory so `npx` could not
  find `@remotion/cli`. All three fixed in `src/render/backends.ts`;
  verified end-to-end: editor `render_project` produces a real MP4.
- **Blink/corrupted frames in Remotion renders.** Parallel render
  tabs in headless Chromium could screenshot before the compositor
  finished painting, baking single tiled-background frames into the
  video. Default is now `--concurrency=1`
  (`MCP_VIDEO_REMOTION_CONCURRENCY` to override). Quality over speed.

### Added

- **Blink-scan quality gate** — frame-by-frame luminance scan; zero
  single-frame drops before a video ships. All 12 delivered sample
  videos scanned; only the superseded pre-fix render had drops.
- **Long-format explainer samples** (`samples/`): 3:59 SEO
  fundamentals explainer and 3:52 non-technical setup tutorial with
  voiceover, burned captions, coded presenter avatar; 9:16 shorts;
  Remotion brand intro. Source included, no MP4s in repo.
- **Kaggle offload pack** (`kaggle/`): batch job runner for heavy
  renders (explainer/Blender/ffmpeg), dry-run default.
- **Publish module scaffold** (`PUBLISH-MODULE-DESIGN.md`):
  approval-gated parallel posting design for YouTube, Threads,
  LinkedIn, Facebook, Instagram, TikTok draft, Reddit/Quora manual.
  Scaffold only — nothing connected, nothing auto-posts.
- **README redesign**: badges, UX/UI screenshot, what's-inside,
  sample output, architecture diagram.

### Licensing

- Core editor is open source (MIT). Remotion is optional and
  **bring-your-own-license** — users who want that feature carry
  their own Remotion license. Default coded-motion + ffmpeg
  pipeline is license-free. Voice providers are BYOK.

### Known limits (honest)

- `export_project` is a queued stub; use `render_project`.
- HyperFrames path untested; `motion` engine maps to Remotion.
- BYOK voice untested live without a user key.
- CapCut/Blender live bridges are GUI-bound.
- LongCat avatar is remote-GPU only, not bundled or local.

## [1.3.0] — 2026-12-18

Blender becomes the third editor backend. Still **59 tools** — no new
tools, every existing tool just gains `editor: "blender"` (and
`render_project` gains `engine: "blender"`).

### Added

- **Blender adapter** (`src/adapters/blender.ts`, `src/adapters/blender-client.ts`).
  `.blend` is a binary format with no safe external writer, so Blender
  writes it: `save_project` serializes the normalized project to a
  generated Python script and executes it in the live Blender instance
  (Video Sequencer rebuild + `save_as_mainfile`). `open_project` dumps
  the current VSE state (strips, channels, texts, modifiers) back into
  the normalized shape. `create_project` resets resolution/fps, clears
  the sequencer, and saves a new `.blend`.
- **Live bridge** over the Blender MCP addon socket —
  `BLENDER_HOST`/`BLENDER_PORT`, default `127.0.0.1:9876`, the same
  addon the OpenCode `blender` MCP server talks to. Headless
  (`blender -b`) cannot serve the bridge; the addon refuses background
  mode. Rendering via the new engine spawns its own headless Blender.
- **`blender` render engine** for `render_project`
  (`src/render/backends.ts`): spawns
  `blender -b <file>.blend -o <output> -a`; binary override
  `MCP_VIDEO_BLENDER_BIN`. Output format, resolution and frame range
  come from the `.blend`'s own settings. Refuses with
  `engine-project-mismatch` when the open project is not a Blender one.
- **Project storage**: `MCP_VIDEO_BLENDER_DIR`, default
  `~/Videos/blender-projects/`, id = filename stem, prefix `blend_`.
- **`docs/BLENDER.md`** — requirements, config, mapping table
  (track→channel, clip→`new_movie`/`new_image`/`new_sound`, text→`TEXT`
  effect strip, visible→mute, volume→strip volume), known limits.

### Known limits (honest)

- Write-back rebuilds the sequencer from scratch. Strip modifiers and
  clip speed are read into `raw` but **not** re-applied on write.
- Opening replaces the scene in the GUI; the current file is saved
  first when it has a path, but unsaved work in a never-saved scene
  would be lost.
- `list_projects` reports duration `0` (reading it would mean opening
  every file in the GUI).
- `duplicate_project` copies the `.blend` binary as-is; the internal
  scene name is unchanged.
- Sub-frame timing rounds — Blender frames are integers, times convert
  µs↔frames via scene fps.
- The Blender path is smoke-covered by the existing 37 checks only
  indirectly (no live Blender in CI); it has been exercised against a
  running GUI but not under automated tests.
- Sample renders live in `samples/` (see README "Sample output").

### Changed

- `EditorKind` is now `"capcut" | "opencut" | "blender"`; project tool
  schemas take the third enum value everywhere it appears.
- `facade.serializeProject` passes Blender's Python-script payload
  through untouched (JSON-encoding it would turn it into a no-op
  string literal), and `saveProjectSerialized` routes it to
  `executeBlenderCode` instead of a file write, surfacing per-strip
  failures as a partial-write error.
- Version bumped to 1.3.0 (`package.json`, `src/server.ts`).

## [1.2.0] — 2026-10-29

No new tools — the count stays at **59**, and CapCut/OpenCut remain the only
editors. This release is the write-path, typing, and onboarding pass.

### Performance

- **CapCut writes no longer do per-clip material lookups.** `buildCapcutDraft`
  builds one `Map<materialId, type>` up front, so resolving `material_type` for
  every segment is O(clips + materials) instead of O(clips × materials). The
  old helper `inferMaterialType` ran a linear `find` per clip inside a `map`
  over the whole timeline; it is gone.
- **Serialization happens once per save.** Every mutation site now calls
  `facade.serializeProject(project)` and hands the finished string to
  `saveProjectSerialized` inside `withRetry`. Previously an `EBUSY` retry loop
  re-ran `JSON.stringify` on the entire project up to three times, which on a
  large timeline meant ~3× the CPU of the actual write. Affects `timeline`,
  `effects`, `audio`, `generation`, `project`, and `text`.
- **Narrower file-lock window.** `writeJson` and `writeText` share one
  `writeSerialized` implementation: the temp file is opened with `wx`, written
  through a single handle, closed, and only then renamed. Only the `rename`
  touches the destination path, which is the smallest window Windows gives us
  against CapCut's folder lock.
- **Dry-run preview snapshots are opt-in.** A dry-run used to serialize the
  project a second time and write a full copy into the cache on *every* call.
  Set `MCP_VIDEO_DRY_RUN_SNAPSHOT=1` to restore that behaviour; the default
  returns `previewPath: null` because the in-memory cache already holds the
  proposed state.
- **What was not changed, deliberately:** there was no
  `JSON.parse(JSON.stringify(...))` anywhere in `src/` to replace. The single
  deep clone is `structuredClone` (`src/tools/timeline.ts`), which is already
  V8-native, and the timeline tools were already doing one `tracks.find` plus
  one `clips.find` — not nested scans.

### Added

- **`src/adapters/raw.ts`** — the sanctioned place where an unmodelled vendor
  object is widened into `RawBag` (`Record<string, unknown>`), plus `isRecord`,
  `toRawBag`, `ensureBag`, `copyBag`, and typed `readString` / `readNumber` /
  `readBoolean` / `readArray` readers.
- **`docs/GETTING-STARTED.md`** — end-to-end onboarding: prerequisites, Windows
  PowerShell and Unix install, what the installers do and refuse to do, manual
  registration for all 8 clients, the runtime contract (open-before-mutate,
  dry-run default, CapCut-closed requirement, backups, path confinement), env
  var table, and a troubleshooting table.
- **`scripts/smoke.mjs`**, wired to `npm run smoke` — boots the built server in
  a throwaway sandbox and asserts 37 behaviours: tool count and registration,
  create → open → track → clip → timeline, the dry-run no-write guarantee, XML
  export plus its BETA labelling, the full path-guard matrix (traversal ids,
  dot-prefixed ids, relative / UNC / device / null-byte media paths, export-root
  escape) with regression checks that the guards are not over-eager,
  vendor-field round-trip, and absence of temp-file litter. `npm run verify`
  runs the typecheck and then the smoke test.

### Changed

- **OpenCut round-trips now preserve unmodelled vendor fields.** CapCut already
  spread its cached raw root back over the document; OpenCut silently dropped
  any key it did not model. Root, track, clip, material, text, and effect bags
  are now spread in, so third-party metadata survives read → mutate → write.
- **Read/write split into pure builders.** `buildCapcutDraft` and
  `buildOpencutProject` produce the vendor document; `writeCapcutDraft` and
  `writeOpencutProject` are thin serialize-and-write wrappers over
  `facade.buildVendorDocument`. This is what makes serialize-once possible.

### Typing

- Type guards replaced casts in `src/safety/validator.ts` (root, material, and
  clip checks now narrow via `isRecord`) and in `src/server.ts` (a
  `LowLevelNotifier` interface for `notification()`, and a `hasShape` guard for
  Zod object schemas, replacing two `as unknown as` escapes).
- Effect and audio mutations write into `clip.raw` / `material.raw` bags
  directly instead of casting them at each assignment.
- Explicit `as Record<string, unknown>` / `as unknown as` occurrences dropped
  from 12 to 6. The two remaining `as unknown as` are intentional: widening a
  vendor root into its own type is exactly what `toRawBag` centralizes.

## [1.1.0] — 2026-10-29

Tool count went from 54 to **59**. No editor adapters were rewritten — CapCut
and OpenCut remain the only editors this server reads and writes.

### Added

- **Effects catalog** — `list_effects`, `get_effect` over 20 curated effects
  (face-tracked, kinetic-text, color-grade, motion, sticker, ambient,
  checklist), each tagged `faceSafe` plus a `timingHint`.
- **`apply_face_effect`** — applies a catalog effect over a timeline window,
  validates the id against the catalog (with a "did you mean" suggestion),
  rejects `end <= start`, and warns in its summary when the effect is not
  face-safe. It writes timeline data (`effect:<id>`), not pixels — no
  face-tracking model runs here.
- **`generate_voice`** — MP3 voiceover through OpenAI (`tts-1`, `tts-1-hd`) or
  ElevenLabs (`eleven_multilingual_v2`), written under the export root.
  Requires `OPENAI_API_KEY` / `ELEVENLABS_API_KEY`.
- **`motion` render engine** — third engine alongside Remotion and
  HyperFrames; scaffolds a composition folder and renders through Remotion
  frame-stepping plus ffmpeg.
- **Shot library** — `list_shots`, `get_shot` motion shot cards by category.
- **`export_timeline_xml` (BETA)** — FCP7 XML (xmeml v4) export aimed at Adobe
  Premiere and Wondershare Filmora. See the beta warning below.
- **Client configs** for Qwen Code (`configs/qwen-config.json`) and ZCode CLI
  (`configs/zcode-config.json`), plus setup sections in `docs/CLIENT_SETUP.md`.

### Changed

- Installers now treat Qwen Code and ZCode as **manual-merge** targets: both
  keep unrelated settings in the same file (`~/.qwen/settings.json`,
  `~/.zcode/cli/setting.json`), so the installers print the merge target
  instead of overwriting.
- Docs state 59 tools across 13 modules.

### Fixed

- `scripts/install-unix.sh` wrote Windows `C:\Users\...` paths from the config
  templates into macOS/Linux client configs. It now rewrites the project root,
  the home prefix and backslashes before writing.
- `applyFaceEffectSchema` in `src/tools/effects.ts` was dead code — defined but
  never registered. It now drives the real `apply_face_effect` tool.
- xmeml builder emitted `file-1` references without ever emitting the matching
  `<file>` definitions, and left `&` unencoded in `pathurl`. Both fixed; the
  sequence now uses FCP7's native `<project><children>` wrapper.

### Known limitations

- **Premiere and Filmora are not supported editors.** `export_timeline_xml` is
  beta and has never been imported into a real Premiere or Filmora install —
  neither app is available to this project. The XML is unit-tested and parses,
  nothing more. Do not use it for paid work until someone verifies it in-app.
- Native Premiere support would need a UXP/CEP plugin bridge into a running
  app; Filmora's `.wfp` is undocumented. Both are separate architecture.
- xmeml export drops text overlays, stickers, effects, transitions and speed
  ramps; the tool reports each skip in `warnings`.
- `export_project` still only records a queued render request — `render_project`
  is the path that actually spawns a renderer.
- Windows installer script is untested on Windows in this environment.

## [1.0.0]

Initial release: CapCut + OpenCut adapters, 54 tools, dry-run-by-default writes,
pre-write backups, schema validation, atomic writes, path-traversal guards,
stdio transport for Cursor, Claude Desktop, Codex CLI, Antigravity, OpenCode
and KiloCode.
