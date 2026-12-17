# Blender backend (live bridge)

`mcp-video-editor` can edit Blender projects through a third adapter,
`editor: "blender"`, alongside CapCut and OpenCut. All 59 tools work
against the same normalized `EditorProject` shape; for Blender the
tools act on your **live Blender GUI** via the Blender MCP addon
socket (`BLENDER_HOST`/`BLENDER_PORT`, default `127.0.0.1:9876` — the
same addon the OpenCode `blender` MCP server talks to).

## Requirements

- Blender GUI running with the Blender MCP addon server started.
  (`blender -b` headless does not work for the bridge: the addon
  refuses to serve in background mode. Rendering via the
  `blender` render engine spawns its own headless Blender.)
- Node server registered like the other clients (see
  GETTING-STARTED); OpenCode config example:

```jsonc
"video-editor": {
  "type": "local",
  "command": ["node", "/path/to/mcp-video-editor/dist/index.js"],
  "environment": { "BLENDER_HOST": "127.0.0.1", "BLENDER_PORT": "9876" }
}
```

## How it works

`.blend` is a binary format with no safe external writer, so Blender
itself is the writer:

- **open_project** — saves the currently loaded file (if it has a
  path), loads the target `.blend` into the GUI, then dumps the
  Video Sequencer state (strips, channels, texts, modifiers) as JSON.
- **save_project** — executes a generated Python script in Blender
  that rebuilds the sequencer from the normalized project and calls
  `save_as_mainfile`. The pre-write backup still happens (file copy).
- **create_project** — resets resolution/fps, clears the sequencer,
  saves a new `.blend` under the projects root.
- **render_project with engine `"blender"`** — spawns
  `blender -b <file>.blend -o <output> -a`
  (`MCP_VIDEO_BLENDER_BIN` overrides the binary). Output format,
  resolution and frame range come from the `.blend`'s own settings.
- Projects live in `MCP_VIDEO_BLENDER_DIR` (default
  `~/Videos/blender-projects/`), addressed by id = filename stem.

## Mapping

| Normalized model | Blender VSE (5.x) |
| --- | --- |
| Track | Sequencer channel (`raw.channel`) |
| Video clip | `new_movie` strip, or `new_scene` when source is `scene:<name>` |
| Image clip | `new_image` strip |
| Audio clip | `new_sound` strip; `clip.volume` → strip volume |
| Text track / overlay | `new_effect(..., 'TEXT')` strip; text/font size carried over |
| `track.visible=false` | strips muted |
| Strip modifiers | read into `effects` (type/name); **not** re-applied on write |
| Clip speed | kept in `clip.raw`; **not** re-applied on write |

## Known limits

- Opening a project replaces the scene in the GUI (current file is
  saved first when it has a path). Unsaved GUI-only work in a
  never-saved scene would be lost — save in Blender first.
- Write-back rebuilds the sequencer from scratch. Blender-side edits
  with no normalized equivalent (retiming keys, effect stacks beyond
  volume/mute) survive only as `raw` metadata, not as live strips.
- `list_projects` reports duration `0` for Blender (reading it would
  mean opening every file in the GUI).
- `duplicate_project` copies the `.blend` binary as-is; the internal
  scene name is unchanged (the new id is the filename).
- Times convert microseconds <-> frames via scene fps; Blender
  frames are ints, so sub-frame timing rounds.
