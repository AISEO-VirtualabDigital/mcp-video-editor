# MCP Video Editor — Setup Tutorial Video Report

Delivered 2026-12-19. Tutorial for non-technical people: set up and configure the MCP Video Editor, plain language throughout ("you don't need to code, your AI agent does the clicking").

## Deliverable

- `~/workspace/your_files/mcp-video-editor-setup-tutorial.mp4`
- ffprobe-verified: 1920x1080, h264 + AAC, **231.85s (3:52)**, 31,879,027 bytes
- English TTS voiceover (581-word script, atempo 1.15 from 266.1s raw), burned captions, chapter progress bar
- Coded canvas presenter avatar (same as SEO explainer): blink, head bob, chapter-start arm wave, mouth driven by 10Hz audio envelope, speaking ring
- Brand: navy #092742 / off-white #FEFFFA / lime #D7E600; step-number badges, checklist, config card, chat bubbles, toolbox/assembly visuals
- Poster frames visually checked at 8s / 80s / 105s / 155s / 220s. First render had clipped code-card lines and chip/caption overlap; fixed in scene and re-rendered, posters re-checked clean.

## Chapters

| Start | Kicker | Headline | Duration |
|---|---|---|---|
| 0:00 | START HERE | Your AI gets a video timeline | 24.2s |
| 0:24 | WHAT YOU NEED | A computer, an agent, 10 minutes | 22.2s |
| 0:46 | STEP 1 · GET THE EDITOR | Download the toolbox | 22.3s |
| 1:08 | STEP 2 · INSTALL | Unpack it, then assemble it | 24.3s |
| 1:33 | STEP 3 · CONNECT | Introduce it to your agent | 23.9s |
| 1:56 | STEP 4 · FIRST CHECK | Ask one simple question | 22.4s |
| 2:19 | STEP 5 · FIRST VIDEO | Describe it. Preview. Approve. | 22.8s |
| 2:42 | OPTIONAL POWER-UPS | Voices, heavy renders, posting | 26.3s |
| 3:08 | IF SOMETHING'S OFF | Three fixes cover almost everything | 23.3s |
| 3:31 | MADEFORWARD | Build what moves business forward | 20.1s |

## Production

- TTS: 10 chapters, 203.6s generation
- Render: headless Chromium coded-motion frames (2,319 frames @10fps, duplicated to 30fps) + ffmpeg mux; final render 316.9s (first pass 320.1s before layout fix)
- Editor participation: connector `call-batch --execute` built the timeline genuinely — 12/12 calls, 0 errors (create/open project, 3 tracks, video+audio clips at full duration, text, export params, save; project `proj_3zWD1m1iEEae`)
- Final mux is Chromium+ffmpeg, not editor `render_project` (motion runtime missing from editor deps, same known limit as SEO video)
- Assets: `~/workspace/mcp-video-editor/setup-tutorial/` (script.json, timings.json, scene.html, render.mjs, make_timings.py, vo/, vo-full.m4a, batch-setup.json, batch-result.json, poster-*.png)
- No API keys used, nothing committed or pushed. Setup steps shown are the product's public docs; no strategy parameters. Closing says "full guide linked below" — no fake URL.

## Honest limits

- Avatar is a coded motion-graphics puppet, not LongCat/photoreal lip-sync (LongCat still cannot run on this VM/Kaggle/RTX 3050).
- Voiceover sped up 1.15x to fit ~4 minutes; motion is 10fps source duplicated to 30fps (smooth-ish, not buttery).
- Publish module described honestly as approval-gated scaffold, not live posting.
- Config card shows a simplified block (`.../dist/index.js`); real path differs per machine — narration says paste the block from the guide/installer.

## Full script

**START HERE — Your AI gets a video timeline**

Imagine telling your AI assistant, make me a thirty second video, and it actually opens a real video timeline and edits it. That is the M C P Video Editor. It gives your AI fifty nine video tools for CapCut, OpenCut, and Blender. You do not drag clips or learn editing software. You describe the video in plain English, and your agent does the clicking.

**WHAT YOU NEED — A computer, an agent, 10 minutes**

Here is all you need. A computer, an AI agent app you already use, like Cursor, Claude, or Codex, and about ten minutes. You will not write code. There are two short commands to copy and paste, and one settings block. Think flat pack furniture, except only five steps, and nothing can break while you practice.

**STEP 1 · GET THE EDITOR — Download the toolbox**

Step one, get the editor. Download it from the project page on GitHub as one folder, and put it somewhere easy to find, like your home folder. Inside is the whole toolbox: the editor, ready made settings for popular AI apps, and a friendly getting started guide. Nothing is installed yet. You have just brought the toolbox home.

**STEP 2 · INSTALL — Unpack it, then assemble it**

Step two, install. Open a terminal inside that folder. Terminal sounds scary, but you only paste two lines. First, n p m install. That unpacks the toolbox. Second, n p m run build. That assembles the parts into the finished editor. Lots of text scrolling by is normal. No red error at the end means you are done.

**STEP 3 · CONNECT — Introduce it to your agent**

Step three, connect it to your agent. The folder includes ready made settings for Cursor, Claude, Codex, and more, plus an installer that can set them up for you. Or paste the one small video editor block into your agent settings and save. That block tells your agent where the editor lives. Then restart the agent, so it notices its new toolbox.

**STEP 4 · FIRST CHECK — Ask one simple question**

Step four, check the connection with one friendly question. Ask your agent, list my video projects. If it answers with your CapCut or OpenCut projects, congratulations, you are connected. An empty list is fine too. Empty still means it can see. Your agent now has video tools it did not have ten minutes ago.

**STEP 5 · FIRST VIDEO — Describe it. Preview. Approve.**

Step five, make your first video. Describe it like you would to a helpful editor. Make a fifteen second vertical video, big captions, friendly voiceover. Your agent shows a safe preview first, called a dry run, and it is on by default. Nothing changes until you approve. Happy? Say go ahead, and it saves and renders the real video.

**OPTIONAL POWER-UPS — Voices, heavy renders, posting**

When you are ready, three optional power ups. One, add your own voice provider key, from OpenAI or ElevenLabs, for premium voiceovers. Your key, your account, your control. Two, heavy renders can offload to Kaggle, a free cloud computer, so your laptop stays cool. Three, a publish module is being built for YouTube, TikTok, and friends, always with your approval first.

**IF SOMETHING'S OFF — Three fixes cover almost everything**

If something feels off, three fixes cover almost everything. Agent cannot see the tools? Restart it, and check the settings point at the right folder. Render slow? Normal for video. Use the Kaggle offload, or render shorter first. Using CapCut projects? Make sure CapCut is installed, and close it before saving so files do not lock.

**MADEFORWARD — Build what moves business forward**

That is the whole setup. Download the toolbox, unpack it, assemble it, introduce it to your agent, and describe your first video. No coding, no timeline dragging, and a safe preview before anything changes. The full guide is linked below. We build what moves business forward. Now go make your first video.
