# mcp-video-editor v2.0.0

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

