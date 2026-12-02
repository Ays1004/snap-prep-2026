#!/usr/bin/env python3
"""Build and validate the offline portal data.

    python3 Exam_Portal/tools/build.py          # rebuild docs + questions + meta, then validate
    python3 Exam_Portal/tools/build.py --check  # validate only

The build is deliberately dependency-free (Python standard library only).
"""
from __future__ import annotations

import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def run(name: str) -> int:
    print(f"\n==> {name}")
    return subprocess.call([sys.executable, os.path.join(HERE, name)])


def main() -> int:
    check_only = "--check" in sys.argv[1:]
    if not check_only:
        # First docs pass lets build_data count the current workspace. The
        # second pass refreshes docs.js with the README stats written after
        # build_data.
        for name in ("build_docs.py", "build_data.py", "update_readme.py", "build_docs.py"):
            code = run(name)
            if code:
                return code
    return run("validate_data.py")


if __name__ == "__main__":
    raise SystemExit(main())
