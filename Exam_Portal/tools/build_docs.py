#!/usr/bin/env python3
"""Regenerate Exam_Portal/data/docs.js from the workspace Markdown and CSV files.

The portal is offline, so documents are bundled as a JS object rather than
fetched. Exam_Portal itself is excluded to avoid self-referential docs.

Run from anywhere:
    python3 Exam_Portal/tools/build_docs.py
"""
from __future__ import annotations

import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
PORTAL = os.path.join(ROOT, "Exam_Portal")
OUT = os.path.join(PORTAL, "data", "docs.js")
SKIP_DIRS = {".git", "Exam_Portal", "node_modules", "__pycache__"}


def main() -> int:
    docs: dict[str, str] = {}
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(
            d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")
        )
        for name in filenames:
            if not name.lower().endswith((".md", ".csv")):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, ROOT).replace(os.sep, "/")
            with open(full, encoding="utf-8") as fh:
                docs[rel] = fh.read()

    ordered = {key: docs[key] for key in sorted(docs)}
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write("/* Generated from the SNAP workspace. Markdown + CSV documents. */\n")
        fh.write("window.SNAP_DOCS = ")
        json.dump(ordered, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")

    csv_count = sum(1 for key in ordered if key.lower().endswith(".csv"))
    size = os.path.getsize(OUT)
    print(f"Wrote {len(ordered)} documents ({csv_count} CSV) to {OUT}")
    print(f"Size: {size:,} bytes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
