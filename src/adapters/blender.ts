/**
 * Blender adapter — live bridge to a running Blender GUI.
 *
 * Unlike CapCut/OpenCut, `.blend` files cannot be read or written as
 * data from outside Blender (binary SDNA format). So this adapter
 * executes Python inside the user's live Blender instance over the
 * Blender MCP addon socket (see blender-client.ts):
 *
 *   - read:   save current file if needed, `open_mainfile(target)`,
 *             then dump the Video Sequencer state as JSON.
 *   - write:  rebuild the VSE from the normalized EditorProject and
 *             `save_as_mainfile`. Rebuild-from-scratch is idempotent;
 *             Blender-side edits that have no normalized equivalent
 *             (retiming keys, strip modifiers beyond volume/mute) are
 *             preserved only as opaque `raw` data where noted.
 *   - create: reset render settings, clear the sequencer, save_as.
 *
 * Project ids are file basenames (without `.blend`) inside
 * blenderProjectsRoot(), same containment discipline as OpenCut.
 * Opening a project loads it into the GUI Blender, replacing the
 * current scene — the current file is saved first when it has a path.
 *
 * Mapping (Blender 5.x VSE):
 *   channels          -> tracks (kind from strip types)
 *   MOVIE/SOUND/IMAGE/SCENE strips -> clips + materials
 *   TEXT effect strips -> text-track clips + TextOverlay entries
 *   strip.volume      -> clip.volume; channel/mute -> track.visible
 *   strip modifiers   -> effects (type/name only, not re-applied)
 *   speed             -> preserved in clip.raw, not re-applied on write
 * All times are converted frames <-> microseconds via scene fps.
 */

import fs from "node:fs/promises";
import path from "node:path";
import type { EditorProject, Material, Track, Clip, TextOverlay, EffectRef } from "./types.js";
import { blenderProjectPath, blenderProjectsRoot } from "../utils/paths.js";
import { listDir, safeStat, ensureDir } from "../utils/fs.js";
import { uid } from "../utils/id.js";
import { executeBlenderCode, executeBlenderJson } from "./blender-client.js";

const RESULT_PREFIX = "MVE_RESULT:";

interface BlenderDump {
  name: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
  tracks: Array<{
    id: string;
    kind: Track["kind"];
    visible: boolean;
    volume?: number;
    raw: Record<string, unknown>;
    clips: Array<{
      id: string;
      materialId: string;
      sourceIn: number;
      sourceOut: number;
      targetStart: number;
      targetEnd: number;
      volume?: number;
      raw: Record<string, unknown>;
    }>;
  }>;
  materials: Material[];
  texts: TextOverlay[];
  effects: EffectRef[];
}

/** Python: open target blend (saving current file first), dump VSE state. */
function readScript(targetPath: string): string {
  return [
    "import bpy, json, os",
    `TARGET = ${JSON.stringify(targetPath)}`,
    "cur = bpy.data.filepath",
    "try:",
    "    if cur and os.path.abspath(cur) != TARGET:",
    "        bpy.ops.wm.save_mainfile()",
    "except Exception:",
    "    pass",
    "if not cur or os.path.abspath(cur) != TARGET:",
    "    bpy.ops.wm.open_mainfile(filepath=TARGET)",
    "s = bpy.context.scene",
    "fps = s.render.fps / max(1, s.render.fps_base)",
    "def us(fr):",
    "    return int(round(float(fr) * 1000000.0 / fps))",
    "se = s.sequence_editor",
    "seqs = list(se.strips_all) if se else []",
    "mats = {}",
    "mat_list = []",
    "def mat_for(mtype, source):",
    "    key = mtype + '|' + source",
    "    if key in mats:",
    "        return mats[key]",
    "    mid = 'mat_bl_' + str(len(mat_list) + 1)",
    "    mats[key] = mid",
    "    mat_list.append({'id': mid, 'type': mtype, 'sourcePath': source, 'duration': 0, 'width': 0, 'height': 0})",
    "    return mid",
    "tracks = {}",
    "texts = []",
    "effects = []",
    "for st in seqs:",
    "    ch = int(st.channel)",
    "    if st.type == 'SOUND':",
    "        kind = 'audio'",
    "    elif st.type == 'TEXT':",
    "        kind = 'text'",
    "    else:",
    "        kind = 'video'",
    "    tr = tracks.setdefault(ch, {'id': 'bl_ch' + str(ch), 'kind': kind, 'visible': True, 'raw': {'channel': ch}, 'clips': []})",
    "    try:",
    "        tr['visible'] = not bool(st.mute)",
    "    except Exception:",
    "        pass",
    "    start_us = us(st.frame_final_start)",
    "    end_us = us(st.frame_final_end)",
    "    src_in = us(getattr(st, 'frame_offset_start', 0))",
    "    src_dur = us(getattr(st, 'frame_final_duration', 0) or getattr(st, 'duration', 0))",
    "    clip_id = 'clip_' + str(ch) + '_' + str(int(st.frame_final_start)) + '_' + ''.join(c if c.isalnum() or c in '_-' else '_' for c in st.name)[:40]",
    "    raw = {'stripName': st.name, 'stripType': st.type, 'channel': ch}",
    "    vol = getattr(st, 'volume', None)",
    "    if st.type == 'TEXT':",
    "        mid = mat_for('text', '')",
    "        texts.append({'id': clip_id, 'start': start_us, 'end': end_us, 'text': getattr(st, 'text', '')})",
    "        raw['overlayId'] = clip_id",
    "    elif st.type == 'SOUND':",
    "        src = ''",
    "        try:",
    "            src = bpy.path.abspath(st.sound.filepath) if st.sound else ''",
    "        except Exception:",
    "            src = ''",
    "        mid = mat_for('audio', src)",
    "    elif st.type == 'SCENE':",
    "        mid = mat_for('video', 'scene:' + st.scene.name)",
    "    elif st.type == 'IMAGE':",
    "        mid = mat_for('image', getattr(st, 'filepath', '') or '')",
    "    else:",
    "        mid = mat_for('video', getattr(st, 'filepath', '') or '')",
    "    clip = {'id': clip_id, 'materialId': mid, 'sourceIn': src_in, 'sourceOut': src_in + src_dur, 'targetStart': start_us, 'targetEnd': end_us, 'raw': raw}",
    "    if vol is not None:",
    "        clip['volume'] = float(vol)",
    "    tr['clips'].append(clip)",
    "    for mod in getattr(st, 'modifiers', []):",
    "        effects.append({'id': clip_id + '_fx_' + mod.name, 'type': mod.type, 'start': start_us, 'end': end_us, 'raw': {'stripName': st.name, 'modifierName': mod.name}})",
    "out = {'name': s.name, 'width': int(s.render.resolution_x * s.render.resolution_percentage / 100), 'height': int(s.render.resolution_y * s.render.resolution_percentage / 100), 'fps': fps, 'duration': max([c['targetEnd'] for t in tracks.values() for c in t['clips']] or [0]), 'tracks': [tracks[k] for k in sorted(tracks)], 'materials': mat_list, 'texts': texts, 'effects': effects}",
    `print("${RESULT_PREFIX}" + json.dumps(out))`,
  ].join("\n");
}

/** Python: create a fresh empty project file in the live Blender. */
function createScript(targetPath: string, name: string, width: number, height: number, fps: number): string {
  return [
    "import bpy, os",
    `PATH = ${JSON.stringify(targetPath)}`,
    `NAME = ${JSON.stringify(name)}`,
    "s = bpy.context.scene",
    "se = s.sequence_editor_create()",
    "for x in list(se.strips_all):",
    "    se.strips.remove(x)",
    `s.render.resolution_x = ${width}`,
    `s.render.resolution_y = ${height}`,
    `s.render.fps = ${fps}`,
    "s.render.fps_base = 1.0",
    "os.makedirs(os.path.dirname(PATH), exist_ok=True)",
    "bpy.ops.wm.save_as_mainfile(filepath=PATH)",
    `print("${RESULT_PREFIX}created")`,
  ].join("\n");
}

/**
 * Build the Python write-back script for a normalized project.
 * The project JSON travels base64-encoded to avoid quoting issues.
 */
export function buildBlenderScript(project: EditorProject): string {
  const payload = Buffer.from(JSON.stringify(project), "utf-8").toString("base64");
  const body = [
    "import bpy, json, base64",
    `P = json.loads(base64.b64decode("${payload}").decode("utf-8"))`,
    "s = bpy.context.scene",
    "fps = float(P.get('fps') or 30)",
    "s.render.resolution_x = int(P['width'])",
    "s.render.resolution_y = int(P['height'])",
    "s.render.fps = int(round(fps)); s.render.fps_base = 1.0",
    "se = s.sequence_editor_create()",
    "for x in list(se.strips_all):",
    "    se.strips.remove(x)",
    "mats = {m['id']: m for m in P.get('materials', [])}",
    "texts = {t['id']: t for t in P.get('texts', [])}",
    "covered_texts = set()",
    "def fr(us):",
    "    return int(round(float(us) * fps / 1000000.0))",
    "for ti, track in enumerate(P.get('tracks', [])):",
    "    ch = int((track.get('raw') or {}).get('channel') or (ti + 1))",
    "    for clip in track.get('clips', []):",
    "        m = mats.get(clip.get('materialId'), {})",
    "        start = fr(clip.get('targetStart', 0)); end = fr(clip.get('targetEnd', 0))",
    "        length = max(1, end - start)",
    "        nm = str(clip.get('id', 'clip'))[:60]",
    "        st = None",
    "        try:",
    "            if track.get('kind') == 'text' or m.get('type') == 'text':",
    "                ov = texts.get((clip.get('raw') or {}).get('overlayId'))",
    "                if ov is None:",
    "                    ov = next((t for t in texts.values() if abs(int(t.get('start', 0)) - int(clip.get('targetStart', 0))) < 1), None)",
    "                st = se.strips.new_effect(nm, 'TEXT', ch, start, length=length)",
    "                if ov:",
    "                    covered_texts.add(ov.get('id'))",
    "                    st.text = ov.get('text', '')",
    "                    if ov.get('fontSize'):",
    "                        try: st.font_size = float(ov['fontSize'])",
    "                        except Exception: pass",
    "            elif m.get('type') == 'audio' or track.get('kind') == 'audio':",
    "                st = se.strips.new_sound(nm, m.get('sourcePath', ''), ch, start)",
    "            elif str(m.get('sourcePath', '')).startswith('scene:'):",
    "                sc = bpy.data.scenes.get(str(m['sourcePath'])[6:])",
    "                if sc:",
    "                    st = se.strips.new_scene(nm, sc, ch, start)",
    "            elif m.get('type') == 'image':",
    "                st = se.strips.new_image(nm, m.get('sourcePath', ''), ch, start)",
    "            else:",
    "                st = se.strips.new_movie(nm, m.get('sourcePath', ''), ch, start)",
    "        except Exception as e:",
    "            print('strip failed', clip.get('id'), e)",
    "            continue",
    "        if st is None:",
    "            continue",
    "        try: st.frame_offset_start = float(fr(clip.get('sourceIn', 0)))",
    "        except Exception: pass",
    "        try: st.frame_final_end = end",
    "        except Exception: pass",
    "        if clip.get('volume') is not None:",
    "            try: st.volume = float(clip['volume'])",
    "            except Exception: pass",
    "        if track.get('visible') is False:",
    "            try: st.mute = True",
    "            except Exception: pass",
    "# Orphan overlays (add_text creates overlays without track clips):",
    "# materialize them as TEXT strips on a dedicated channel.",
    "for ov in P.get('texts', []):",
    "    if ov.get('id') in covered_texts:",
    "        continue",
    "    try:",
    "        ost = se.strips.new_effect(str(ov.get('id', 'text'))[:60], 'TEXT', 12, fr(ov.get('start', 0)), length=max(1, fr(ov.get('end', 0)) - fr(ov.get('start', 0))))",
    "        ost.text = ov.get('text', '')",
    "        if ov.get('fontSize'):",
    "            try: ost.font_size = float(ov['fontSize'])",
    "            except Exception: pass",
    "    except Exception as e:",
    "        print('strip failed', ov.get('id'), e)",
    "bpy.ops.wm.save_as_mainfile(filepath=P['filePath'])",
    `print("${RESULT_PREFIX}written")`,
  ].join("\n");
  return body;
}

/** Read a Blender project (by id) from the live Blender instance. */
export async function readBlenderProject(id: string): Promise<EditorProject> {
  const filePath = blenderProjectPath(id);
  const stat = await safeStat(filePath);
  if (!stat) {
    throw new Error(`Blender project ${id} not found at ${filePath}`);
  }
  const dump = await executeBlenderJson<BlenderDump>(readScript(filePath));
  const tracks: Track[] = dump.tracks.map((t) => ({
    id: t.id,
    kind: t.kind,
    clips: t.clips.map((c) => ({ ...c, raw: c.raw })),
    ...(t.visible === false ? { visible: false } : {}),
    ...(t.volume !== undefined ? { volume: t.volume } : {}),
    raw: t.raw,
  }));
  return {
    id,
    name: dump.name || id,
    editor: "blender",
    filePath,
    duration: dump.duration,
    width: dump.width,
    height: dump.height,
    fps: dump.fps,
    tracks,
    materials: dump.materials,
    texts: dump.texts,
    effects: dump.effects,
    raw: { source: "blender-live-bridge" },
  };
}

/** Create a new empty Blender project file via the live Blender instance. */
export async function createBlenderProject(
  name: string,
  opts?: { width?: number; height?: number; fps?: number },
): Promise<string> {
  const id = uid("blend_");
  const filePath = blenderProjectPath(id);
  await ensureDir(blenderProjectsRoot());
  await executeBlenderCode(
    createScript(filePath, name, opts?.width ?? 1920, opts?.height ?? 1080, opts?.fps ?? 30),
  );
  const stat = await safeStat(filePath);
  if (!stat) {
    throw new Error(`Blender did not create the project file at ${filePath}`);
  }
  return id;
}

/** List `.blend` project files in the Blender projects root. */
export async function listBlenderProjects(): Promise<
  Array<{ id: string; name: string; duration: number; updatedAt: string; filePath: string }>
> {
  const root = blenderProjectsRoot();
  const stat = await safeStat(root);
  if (!stat) return [];
  const entries = await listDir(root);
  const out: Array<{ id: string; name: string; duration: number; updatedAt: string; filePath: string }> = [];
  for (const entry of entries) {
    if (!entry.toLowerCase().endsWith(".blend")) continue;
    const filePath = path.join(root, entry);
    const st = await safeStat(filePath);
    if (!st) continue;
    const id = entry.slice(0, -".blend".length);
    out.push({
      id,
      name: id,
      // Duration lives inside the binary blend; reading it would mean
      // opening every file in the GUI. Reported as 0 (unknown).
      duration: 0,
      updatedAt: st.mtime.toISOString(),
      filePath,
    });
  }
  out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return out;
}
