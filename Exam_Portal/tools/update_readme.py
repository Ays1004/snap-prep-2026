#!/usr/bin/env python3
"""Refresh the generated stats block in Exam_Portal/README.md.

Reads window.SNAP_META from data/meta.js and replaces the content between
<!-- PORTAL_STATS:START --> and <!-- PORTAL_STATS:END -->.
"""
from __future__ import annotations

import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
PORTAL = os.path.abspath(os.path.join(HERE, ".."))
META = os.path.join(PORTAL, "data", "meta.js")
README = os.path.join(PORTAL, "README.md")
START = "<!-- PORTAL_STATS:START -->"
END = "<!-- PORTAL_STATS:END -->"


def main() -> int:
    src = open(META, encoding="utf-8").read()
    match = re.search(r"^window\.SNAP_META\s*=\s*(.*);\s*$", src, re.M)
    if not match:
        raise SystemExit("Could not read window.SNAP_META from meta.js")
    meta = json.loads(match.group(1))
    c = meta["counts"]

    rows = [
        ("Questions in the runtime bank", f"**{c['bank']:,}**"),
        ("Quiz-ready questions", f"**{c['quizReady']:,}**"),
        ("Unique practice questions", f"**{c['uniquePractice']:,}**"),
        ("Paper-only source questions (hidden from quizzes)", f"**{c['paperOnly']:,}**"),
        ("Duplicate copies (hidden from practice)", f"**{c['duplicateCopies']:,}**"),
        ("Active timed mock/PDF sets", f"**{c.get('activeMocks', c['mocks'])}** ({c.get('archivedMocks', 0)} original mocks archived)"),
        ("Documents (Markdown + CSV)", f"**{c['docs']}** ({c['docs'] - c['csvDocuments']} Markdown + {c['csvDocuments']} CSV)"),
        ("Full 11-part topic notes", f"**{c['topicNotes']}**"),
        ("Verified third-party PYQs", f"**{c['verifiedPyq']}**"),
        ("Official SIU PYQs", f"**{c['officialPyq']}**"),
    ]
    block = "\n".join(["| Item | Count |", "|---|---:|"] + [f"| {name} | {value} |" for name, value in rows])

    readme = open(README, encoding="utf-8").read()
    if START not in readme or END not in readme:
        raise SystemExit(f"Missing {START} / {END} markers in README.md")
    updated = re.sub(
        re.escape(START) + r".*?" + re.escape(END),
        START + "\n" + block + "\n" + END,
        readme,
        flags=re.S,
    )
    with open(README, "w", encoding="utf-8") as fh:
        fh.write(updated)
    print(f"Updated portal stats in {README}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
