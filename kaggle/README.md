# Kaggle offload pack — mcp-video-editor

Kaggle is a **batch job runner**, not a persistent MCP server. The editor
stays on Jojo's machine; heavy jobs go to Kaggle as a manifest + assets,
and finished MP4s come back from `/kaggle/working`.

## What fits / what doesn't

| Job | Kaggle T4 x2 | Why |
| --- | --- | --- |
| Explainer render (Three.js/Canvas, headless) | ✅ | CPU/headless-browser work, $0 AI cost |
| Blender render (`blender -b`, GPU) | ✅ | T4 renders fine; batch shots, stitch after |
| ffmpeg stitch / transcode | ✅ | trivial |
| LongCat avatar (13.6B DiT) | ❌ | INT8 ~24–32GB VRAM (secondary reports), T4 = Turing, no BF16 tensor cores, FlashAttention-2 needs Ampere+; weights strain the 20GB saved-output limit. Rented/hosted GPU instead |
| CapCut GUI editing | ❌ | GUI-bound, Windows/macOS app; draft JSON editing stays local |
| Blender live bridge (VSE via addon socket) | ❌ | addon refuses background mode; GUI only. Headless `blender -b` render is the Kaggle path |
| MCP server itself | ❌ | stdio server, no inbound connection on Kaggle; only its render jobs offload |

Kaggle free tier (checked 2026-12-19): T4 x2 (two separate 16GB cards,
not one 32GB), ~30 GPU-hours/week, 12-hour sessions, 4 CPU / 29GB RAM,
20GB saved output in `/kaggle/working`. P100 retired 2026-09-15.

## Files

- `mcp-video-editor-kaggle.ipynb` — notebook Jojo runs in his own Kaggle
  account: environment checks, pinned clones, manifest, dry-run first,
  then execute, outputs listed from `/kaggle/working`.
- `job_runner.py` — manifest runner. Dry-run by default; `--execute`
  runs jobs. Rejects `longcat`/`avatar`/`capcut` job kinds on purpose.
- `manifest.example.json` — example jobs (explainer, blender, stitch).
  Fill in real argv/paths on Kaggle; nothing here runs locally.

## Rules

- One legitimate Kaggle account (Jojo's). GPU quota is his to spend.
- Dry-run the manifest first, every time. Check output sizes against
  the 20GB saved-output limit before long renders.
- API keys (OpenAI/ElevenLabs TTS) stay local unless a job truly needs
  them; if used on Kaggle, Kaggle Secrets only, never in the notebook.
- Pinned commits: explainer-video `47369c4ae24036b039a5edf14ee260b03a516355`,
  mcp-video-editor `b23b68024d06d55fba596ca71d122b5d48f5e6e0`.
  Re-pin deliberately, re-scan explainer before installing a new version.
