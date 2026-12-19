#!/usr/bin/env python3
"""Kaggle batch job runner for mcp-video-editor offloading (our own code).

Kaggle is a batch runner, not a persistent MCP server: the editor stays
local, a job manifest + assets go in, finished MP4s come out.

Manifest format (JSON):
{
  "jobs": [
    {"name": "explainer-9x16", "kind": "explainer",
     "argv": ["node", "..."], "cwd": "/kaggle/working/explainer-video",
     "output": "out/explainer.mp4"},
    {"name": "blender-shot", "kind": "blender",
     "argv": ["blender", "-b", "scene.blend", "-o", "out/frame_####", "-a"],
     "output": "out/shot.mp4"},
    {"name": "stitch", "kind": "ffmpeg_stitch",
     "inputs": ["out/a.mp4", "out/b.mp4"], "output": "out/final.mp4"}
  ]
}

Kinds: explainer | blender | ffmpeg_stitch. LongCat avatar jobs are
rejected on purpose: the 13.6B model does not fit Kaggle T4 x2 (16GB
cards, no BF16 tensor cores) in any supported way.

Default is dry-run: prints what would run, executes nothing.
Pass --execute to actually run jobs (only on Kaggle / your own machine).
"""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ALLOWED_KINDS = {"explainer", "blender", "ffmpeg_stitch"}
REJECTED_KINDS = {"longcat", "avatar", "capcut"}


def load_manifest(path: Path) -> list[dict]:
    data = json.loads(path.read_text(encoding="utf-8"))
    jobs = data.get("jobs")
    if not isinstance(jobs, list) or not jobs:
        raise SystemExit("manifest must contain a non-empty 'jobs' list")
    for job in jobs:
        kind = job.get("kind", "")
        if kind in REJECTED_KINDS:
            raise SystemExit(
                f"job {job.get('name')!r}: kind {kind!r} is not Kaggle-compatible "
                "(LongCat avatar does not fit T4 x2; CapCut is GUI-bound). "
                "Keep it local / on a rented GPU."
            )
        if kind not in ALLOWED_KINDS:
            raise SystemExit(f"job {job.get('name')!r}: unknown kind {kind!r}")
        if not job.get("output"):
            raise SystemExit(f"job {job.get('name')!r}: missing 'output'")
    return jobs


def stitch_argv(job: dict, out_root: Path) -> list[str]:
    inputs = job.get("inputs") or []
    if len(inputs) < 2:
        raise SystemExit(f"job {job.get('name')!r}: ffmpeg_stitch needs >=2 inputs")
    list_file = out_root / f".{job['name']}-concat.txt"
    list_file.write_text(
        "".join(f"file '{(out_root / p).resolve()}'\n" for p in inputs),
        encoding="utf-8",
    )
    return [
        "ffmpeg", "-y", "-f", "concat", "-safe", "0",
        "-i", str(list_file), "-c", "copy", str(out_root / job["output"]),
    ]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("manifest", type=Path)
    ap.add_argument("--out-root", type=Path, default=Path("/kaggle/working"))
    ap.add_argument("--execute", action="store_true",
                    help="actually run jobs (default: dry-run, print only)")
    args = ap.parse_args()

    jobs = load_manifest(args.manifest)
    args.out_root.mkdir(parents=True, exist_ok=True)

    for tool in ("ffmpeg", "node"):
        print(f"[check] {tool}: {shutil.which(tool) or 'NOT FOUND'}")

    for job in jobs:
        argv = (stitch_argv(job, args.out_root)
                if job["kind"] == "ffmpeg_stitch" else job.get("argv"))
        if not argv:
            raise SystemExit(f"job {job['name']!r}: missing 'argv'")
        print(f"[{'run' if args.execute else 'dry-run'}] {job['name']} "
              f"({job['kind']}): {' '.join(map(str, argv))}")
        if not args.execute:
            continue
        (args.out_root / job["output"]).parent.mkdir(parents=True, exist_ok=True)
        proc = subprocess.run(argv, cwd=job.get("cwd") or args.out_root)
        if proc.returncode != 0:
            print(f"[fail] {job['name']} exited {proc.returncode}", file=sys.stderr)
            return proc.returncode
        out = args.out_root / job["output"]
        if not out.exists():
            print(f"[fail] {job['name']}: output missing: {out}", file=sys.stderr)
            return 1
        print(f"[ok] {job['name']} -> {out} ({out.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
