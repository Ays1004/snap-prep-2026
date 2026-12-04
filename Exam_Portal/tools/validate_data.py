#!/usr/bin/env python3
"""Validate the generated SNAP portal data.

Run from anywhere:
    python3 Exam_Portal/tools/validate_data.py
    python3 Exam_Portal/tools/validate_data.py --out Exam_Portal/tools/data_report.json

Exit code 0 = no errors (warnings allowed), 1 = errors found.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.parse
from collections import Counter, defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORTAL = os.path.join(ROOT, "Exam_Portal")
BANK_PATH = os.path.join(PORTAL, "data", "questions.js")
DOCS_PATH = os.path.join(PORTAL, "data", "docs.js")
APP_PATH = os.path.join(PORTAL, "assets", "app.js")
ARCHIVE_PATH = os.path.join(PORTAL, "data", "archived_original_mocks.json")
CLEANUP_PATH = os.path.join(PORTAL, "data", "bank_cleanup.json")
REPAIRS_PATH = os.path.join(PORTAL, "data", "question_repairs.json")

VALID_SECTIONS = {"English", "LR", "Quant", "Ethics"}
SECTION_LABELS = {
    "English": "General English",
    "LR": "Analytical & Logical Reasoning",
    "Quant": "Quantitative-DI-DS",
    "Ethics": "Ethics, Morality & Values",
}
VALID_DIFFICULTIES = {"Easy", "Moderate", "Difficult"}
PLACEHOLDERS = ("[no options printed", "[image-based")
RAW_LATEX = re.compile(r"\\[a-zA-Z]+|\$[^$]+\$|\\\(|\\\)")


def load_js(path: str, var: str):
    with open(path, encoding="utf-8") as fh:
        src = fh.read()
    match = re.search(r"^window\." + re.escape(var) + r"\s*=\s*(.*);\s*$", src, re.M)
    if not match:
        raise SystemExit(f"Could not find window.{var} in {path}")
    return json.loads(match.group(1))


def normalized_stem(stem: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (stem or "").lower()).strip()


def origin_for(qid: str) -> str:
    if qid.startswith(("EN", "ET", "LR", "QT")):
        return "original"
    if qid.startswith("AP"):
        return "pyq-apti4all"
    if qid.startswith(("PY22", "PY23", "PY24")):
        return "pdf-cracku"
    if qid.startswith("PYSM"):
        return "third-party-mock"
    if qid.startswith("AT"):
        return "pdf-attached"
    if qid.startswith("TIME"):
        return "time-mock"
    return "unknown"


def is_quiz_ready(q: dict) -> bool:
    if q.get("quiz_ready") is False:
        return False
    opts = q.get("options")
    ans = q.get("answer")
    # A handful of historical PDF items print five options. They are still
    # answerable, but are reported as a warning rather than silently accepted.
    if not isinstance(opts, list) or len(opts) not in (4, 5):
        return False
    if not all(isinstance(o, str) and o.strip() for o in opts):
        return False
    if any(any(p in o.lower() for p in PLACEHOLDERS) for o in opts):
        return False
    if not isinstance(ans, int) or isinstance(ans, bool) or not (0 <= ans <= 3):
        return False
    return bool((q.get("stem") or "").strip())


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", help="Write a JSON report to this path")
    args = ap.parse_args()

    bank = load_js(BANK_PATH, "SNAP_BANK")
    mocks = load_js(BANK_PATH, "SNAP_MOCKS")
    docs = load_js(DOCS_PATH, "SNAP_DOCS")
    archived_ids = set()
    if os.path.exists(ARCHIVE_PATH):
        with open(ARCHIVE_PATH, encoding="utf-8") as fh:
            archived_ids = set(json.load(fh).get("ids", []))
    removed_broken_ids = set()
    trimmed_ids = set()
    if os.path.exists(CLEANUP_PATH):
        with open(CLEANUP_PATH, encoding="utf-8") as fh:
            cleanup = json.load(fh)
        removed_broken_ids = set(cleanup.get("removed_broken_pdf", {}))
        trimmed_ids = set(cleanup.get("five_option_trimmed", []))
    repair_ids = set()
    if os.path.exists(REPAIRS_PATH):
        with open(REPAIRS_PATH, encoding="utf-8") as fh:
            repair_ids = set(json.load(fh))

    errors: list[str] = []
    warnings: list[str] = []
    if not os.path.exists(ARCHIVE_PATH):
        warnings.append("archived_original_mocks.json missing; archived mock IDs were not checked")
    if not os.path.exists(CLEANUP_PATH):
        warnings.append("bank_cleanup.json missing; broken-PDF removals were not checked")
    if not os.path.exists(REPAIRS_PATH):
        warnings.append("question_repairs.json missing; curated stem repairs were not checked")
    time_repairs = sorted(qid for qid in repair_ids if qid.startswith("TIME"))
    if time_repairs:
        errors.append(f"TIME questions present in question_repairs.json: {time_repairs[:5]}")
    missing_repairs = sorted(qid for qid in repair_ids if qid not in {q.get("id") for q in bank})
    if missing_repairs:
        errors.append(f"Repairs target missing question IDs: {missing_repairs[:5]}")
    by_id = {}
    duplicate_ids = []
    duplicate_groups = defaultdict(list)
    invalid = []
    five_option = []
    section_counts = Counter()
    difficulty_counts = Counter()
    origin_counts = Counter()
    topic_counts = Counter()

    for q in bank:
        qid = q.get("id")
        if not qid:
            errors.append("Question without an id")
            continue
        if qid in by_id:
            duplicate_ids.append(qid)
        by_id[qid] = q
        section = q.get("section")
        section_counts[section] += 1
        difficulty_counts[q.get("difficulty")] += 1
        origin_counts[origin_for(qid)] += 1
        topic_counts[q.get("topic")] += 1
        if section not in VALID_SECTIONS:
            errors.append(f"{qid}: invalid section {section!r}")
        if q.get("difficulty") not in VALID_DIFFICULTIES:
            warnings.append(f"{qid}: unusual difficulty {q.get('difficulty')!r}")
        if qid in archived_ids:
            errors.append(f"{qid}: archived original-mock question still in bank")
        if not qid.startswith("TIME"):
            opts = q.get("options")
            ans = q.get("answer")
            if qid in removed_broken_ids:
                errors.append(f"{qid}: broken PDF item still in bank")
            if qid in trimmed_ids:
                if not isinstance(opts, list) or len(opts) != 4:
                    errors.append(f"{qid}: trimmed five-option item does not have four options")
                if "five-option-trimmed" not in (q.get("warnings") or []):
                    warnings.append(f"{qid}: trimmed five-option item is missing its warning label")
            if not isinstance(opts, list) or len(opts) != 4:
                count = len(opts) if isinstance(opts, list) else "no"
                errors.append(f"{qid}: non-TIME item has {count} options (expected 4)")
            if (not isinstance(ans, int) or isinstance(ans, bool)
                    or not isinstance(opts, list) or not (0 <= ans < len(opts))):
                errors.append(f"{qid}: non-TIME item has invalid answer index {ans!r}")
            if isinstance(opts, list) and any(not isinstance(o, str) or not o.strip() for o in opts):
                errors.append(f"{qid}: non-TIME item has blank/non-string option")
            if isinstance(opts, list) and any(any(p in str(o).lower() for p in PLACEHOLDERS) for o in opts):
                errors.append(f"{qid}: non-TIME item has placeholder option")
            if not (q.get("stem") or "").strip():
                errors.append(f"{qid}: non-TIME item has empty stem")
            text = " ".join(
                [q.get("stem", "")]
                + [str(o) for o in (opts or [])]
                + [str(q.get("explanation", ""))]
            )
            if RAW_LATEX.search(text):
                warnings.append(f"{qid}: raw LaTeX remains")
        if is_quiz_ready(q):
            opts = q["options"]
            if len(opts) != 4:
                five_option.append(qid)
                warnings.append(f"{qid}: {len(opts)} options (expected 4)")
            if any(any(p in o.lower() for p in PLACEHOLDERS) for o in opts):
                errors.append(f"{qid}: placeholder option")
            if not (q.get("stem") or "").strip():
                errors.append(f"{qid}: empty stem")
        else:
            invalid.append(
                {
                    "id": qid,
                    "section": section,
                    "answer": q.get("answer"),
                    "options": len(q.get("options") or []),
                    "reason": "no answer/options or marked quiz_ready=false",
                }
            )
        key = normalized_stem(q.get("stem", ""))
        if key:
            duplicate_groups[key].append(qid)

    if duplicate_ids:
        errors.append(f"Duplicate question IDs: {sorted(set(duplicate_ids))[:10]}")
    duplicate_groups = {k: v for k, v in duplicate_groups.items() if len(v) > 1}
    duplicate_questions = sum(len(v) for v in duplicate_groups.values())
    duplicate_copies = duplicate_questions - len(duplicate_groups)
    if duplicate_copies:
        warnings.append(
            f"{len(duplicate_groups)} duplicate stem groups covering {duplicate_questions} questions "
            f"({duplicate_copies} extra copies)"
        )
    for q in bank:
        dup = q.get("duplicate_of")
        if dup and dup not in by_id:
            errors.append(f"{q.get('id')}: duplicate_of target missing ({dup})")

    missing_mock_ids = []
    for mock_no, ids in sorted(mocks.items(), key=lambda kv: int(kv[0])):
        for qid in ids:
            if qid in archived_ids:
                errors.append(f"Mock {mock_no}: references archived question {qid}")
            if qid in removed_broken_ids:
                errors.append(f"Mock {mock_no}: references removed broken PDF question {qid}")
            if qid not in by_id:
                missing_mock_ids.append((mock_no, qid))
            elif not is_quiz_ready(by_id[qid]):
                missing_mock_ids.append((mock_no, qid))
        expected_prefix = f"06_Mock_Tests/Mock_{int(mock_no):02d}/"
        for name in ("Question_Paper.md", "Answer_Key.md", "Detailed_Solutions.md", "Performance_Analysis.md"):
            path = expected_prefix + name
            if path not in docs:
                warnings.append(f"Mock {mock_no}: missing document {path}")
    if missing_mock_ids:
        errors.append(f"Mock references invalid/missing questions: {missing_mock_ids[:10]}")

    # Static document links in app.js.
    app_src = open(APP_PATH, encoding="utf-8").read()
    static_doc_links = []
    for raw in re.findall(r"#/doc/([^'\"<>\\s]+)", app_src):
        # Template literals such as #/doc/${encodeURIComponent(path)} are
        # resolved at runtime; only check static paths here.
        if "${" in raw or "encodeURIComponent" in raw or raw.endswith("("):
            continue
        try:
            path = urllib.parse.unquote(raw)
        except Exception:
            path = raw
        if path not in docs:
            static_doc_links.append(path)
    # docCard('...', 'path/to/file.md', ...) literals.
    for path in re.findall(r"docCard\([^\n]*?'([^']+\.(?:md|csv))'", app_src):
        if path not in docs:
            static_doc_links.append(path)
    if static_doc_links:
        errors.append(f"Static #/doc links missing from docs.js: {sorted(set(static_doc_links))}")

    csv_docs = sorted(p for p in docs if p.lower().endswith(".csv"))
    print("SNAP portal data report")
    print("-----------------------")
    print(f"Questions: {len(bank)}")
    print(f"Sections:  {dict(section_counts)}")
    print(f"Difficulty:{dict(difficulty_counts)}")
    print(f"Origins:   {dict(origin_counts)}")
    print(f"Mocks:     {len(mocks)} sets, {sum(len(v) for v in mocks.values())} quiz IDs")
    print(f"Documents: {len(docs)} ({len(csv_docs)} CSV)")
    print(f"Quiz-ready: {len(bank) - len(invalid)} | paper-only: {len(invalid)}")
    print(f"Duplicate groups: {len(duplicate_groups)} ({duplicate_copies} extra copies)")
    print(f"Five-option questions: {len(five_option)}")
    print(f"Errors: {len(errors)} | Warnings: {len(warnings)}")
    if errors:
        print("\nERRORS")
        for item in errors:
            print("  -", item)
    if warnings:
        print("\nWARNINGS")
        for item in warnings[:40]:
            print("  -", item)
        if len(warnings) > 40:
            print(f"  ... and {len(warnings) - 40} more")
    print("\nInvalid / paper-only questions:")
    for item in invalid[:40]:
        print(f"  - {item['id']}: answer={item['answer']!r}, options={item['options']}")
    if len(invalid) > 40:
        print(f"  ... and {len(invalid) - 40} more")

    report = {
        "counts": {
            "questions": len(bank),
            "mocks": len(mocks),
            "mock_question_ids": sum(len(v) for v in mocks.values()),
            "documents": len(docs),
            "csv_documents": len(csv_docs),
            "quiz_ready": len(bank) - len(invalid),
            "paper_only": len(invalid),
            "duplicate_groups": len(duplicate_groups),
            "duplicate_questions": duplicate_questions,
            "duplicate_copies": duplicate_copies,
            "five_option": len(five_option),
            "archived_original_ids": len(archived_ids),
            "removed_broken_pdf": len(removed_broken_ids),
            "five_option_trimmed": len(trimmed_ids),
            "question_repairs": len(repair_ids),
        },
        "sections": dict(section_counts),
        "difficulties": dict(difficulty_counts),
        "origins": dict(origin_counts),
        "invalid": invalid,
        "five_option": five_option,
        "duplicate_groups": {k: v for k, v in duplicate_groups.items()},
        "errors": errors,
        "warnings": warnings,
    }
    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            json.dump(report, fh, indent=2)
        print(f"\nJSON report written to {args.out}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
