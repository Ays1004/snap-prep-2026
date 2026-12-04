#!/usr/bin/env python3
"""Normalize the portal question bank and generate SNAP_META.

Adds, for every question:
  - quiz_ready: whether it can be used in a timed quiz
  - origin: provenance label
  - duplicate_of: canonical copy for practice display
  - warnings: source caveats (currently five-option items)

Also fixes known metadata problems (AT32 section/topic drift), filters
paper-only IDs out of SNAP_MOCKS, and writes data/meta.js.

Run from anywhere:
    python3 Exam_Portal/tools/build_data.py
"""
from __future__ import annotations

import glob
import json
import os
import re
from collections import Counter, defaultdict
from datetime import datetime

from math_text import math_to_text

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
PORTAL = os.path.join(ROOT, "Exam_Portal")
BANK_PATH = os.path.join(PORTAL, "data", "questions.js")
DOCS_PATH = os.path.join(PORTAL, "data", "docs.js")
META_PATH = os.path.join(PORTAL, "data", "meta.js")
REPORT_PATH = os.path.join(HERE, "data_report.json")
ARCHIVE_PATH = os.path.join(PORTAL, "data", "archived_original_mocks.json")
CLEANUP_PATH = os.path.join(PORTAL, "data", "bank_cleanup.json")
REPAIRS_PATH = os.path.join(PORTAL, "data", "question_repairs.json")

PLACEHOLDERS = ("[no options printed", "[image-based")
VALID_SECTIONS = {"English", "LR", "Quant", "Ethics"}

# Kept in sync with 06_Mock_Tests/build_attached_pyqs.py. Used only to
# recompute topics for AT32 after its section labels are corrected.
TOPIC_RULES = {
    "English": [
        ("reading comprehension", "Reading Comprehension"), ("passage", "Reading Comprehension"),
        ("para", "Para Jumbles"), ("jumbled", "Para Jumbles"), ("rearrange", "Para Jumbles"),
        ("spelling", "Vocabulary"), ("synonym", "Vocabulary"), ("antonym", "Vocabulary"),
        ("meaning", "Vocabulary"), ("idiom", "Idioms and Phrases"), ("analogy", "Analogy"),
        ("blank", "Fill in the Blanks"), ("grammar", "Grammar"), ("error", "Sentence Correction"),
        ("voice", "Grammar"), ("speech", "Grammar"), ("article", "Grammar"),
        ("preposition", "Grammar"), ("adverb", "Grammar"), ("noun", "Grammar"),
        ("sentence", "Sentence Correction"),
    ],
    "LR": [
        ("seating", "Seating Arrangements"), ("sitting", "Seating Arrangements"),
        ("blood relation", "Blood Relations"), ("relation", "Blood Relations"),
        ("direction", "Directions"), ("coding", "Coding Decoding"), ("syllogism", "Syllogisms"),
        ("assumption", "Logical Deductions"), ("conclusion", "Logical Deductions"),
        ("statement", "Logical Deductions"), ("argument", "Logical Deductions"),
        ("series", "Sequences and Series"), ("puzzle", "Analytical Puzzles"), ("clock", "Analytical Puzzles"),
        ("calendar", "Analytical Puzzles"), ("analogy", "Analogy"),
    ],
    "Quant": [
        ("probability", "Modern Mathematics"), ("permutation", "Modern Mathematics"),
        ("combination", "Modern Mathematics"), ("percentage", "Arithmetic"), ("profit", "Arithmetic"),
        ("discount", "Arithmetic"), ("ratio", "Arithmetic"), ("average", "Arithmetic"),
        ("speed", "Arithmetic"), ("work", "Arithmetic"), ("interest", "Arithmetic"),
        ("number", "Number System"), ("remainder", "Number System"), ("divisible", "Number System"),
        ("chart", "Data Interpretation"), ("table", "Data Interpretation"), ("graph", "Data Interpretation"),
        ("geometry", "Geometry and Mensuration"), ("triangle", "Geometry and Mensuration"),
        ("circle", "Geometry and Mensuration"), ("area", "Geometry and Mensuration"),
        ("log", "Algebra"), ("series", "Algebra"), ("progression", "Algebra"),
    ],
}


def topic_for(section: str, stem: str) -> str:
    low = (stem or "").lower()
    for key, topic in TOPIC_RULES.get(section, []):
        if key in low:
            return topic
    return {
        "English": "General English",
        "LR": "Logical Deductions",
        "Quant": "Quantitative Aptitude",
        "Ethics": "Ethics & Values",
    }.get(section, "General")


def load_js(path: str, var: str):
    with open(path, encoding="utf-8") as fh:
        src = fh.read()
    match = re.search(r"^window\." + re.escape(var) + r"\s*=\s*(.*);\s*$", src, re.M)
    if not match:
        raise SystemExit(f"Could not find window.{var} in {path}")
    return json.loads(match.group(1))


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


def normalize_stem(stem: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (stem or "").lower()).strip()


def quiz_ready(q: dict) -> bool:
    opts = q.get("options")
    answer = q.get("answer")
    if not isinstance(opts, list) or len(opts) not in (4, 5):
        return False
    if not all(isinstance(o, str) and o.strip() for o in opts):
        return False
    if any(any(p in o.lower() for p in PLACEHOLDERS) for o in opts):
        return False
    if not isinstance(answer, int) or isinstance(answer, bool) or not (0 <= answer <= 3):
        return False
    return bool((q.get("stem") or "").strip())


def fix_at32_sections(bank: list[dict]) -> int:
    """AT32 was extracted with every question tagged English.

    The source PDF headings are VERBAL ABILITY (Q1-15), LOGICAL REASONING
    (Q16-40) and QUANTS (Q41-60). The generated IDs use the original question
    number, so we can restore the section and recompute the topic.
    """
    fixed = 0
    for q in bank:
        qid = q.get("id", "")
        if not qid.startswith("AT32E"):
            continue
        match = re.search(r"(\d+)$", qid)
        if not match:
            continue
        n = int(match.group(1))
        if 1 <= n <= 15:
            section = "English"
        elif 16 <= n <= 40:
            section = "LR"
        elif 41 <= n <= 60:
            section = "Quant"
        else:
            continue
        if q.get("section") != section:
            fixed += 1
        q["section"] = section
        q["topic"] = topic_for(section, q.get("stem", ""))
    return fixed


def strip_generated_fields(q: dict) -> None:
    for key in ("quiz_ready", "origin", "duplicate_of", "warnings", "section_fixed"):
        q.pop(key, None)


def canonical_sort_key(q: dict) -> tuple:
    priority = {
        "original": 0,
        "pyq-apti4all": 1,
        "pdf-cracku": 2,
        "pdf-attached": 3,
        "third-party-mock": 4,
        "unknown": 5,
    }
    # Prefer answerable copies, then higher-confidence provenance, then the
    # lowest ID (which keeps links stable and deterministic).
    return (
        0 if q.get("quiz_ready") else 1,
        priority.get(q.get("origin"), 9),
        q.get("id", ""),
    )


def mock_config(time_sources: list[dict] | None = None) -> dict[str, dict]:
    cfg: dict[str, dict] = {}
    for n in range(1, 21):
        cfg[str(n)] = {
            "title": f"Full-length Mock {n:02d}",
            "group": "original",
            "badge": "ORIGINAL",
            "pattern": "SNAP 2026 · 4 sections",
            "year": 2026,
            "source": "Original",
            "note": "Original SNAP 2026-style paper.",
            "memory": False,
            "verified": False,
            "archived": True,
        }

    pdf = [
        (21, "SNAP 2022 paper", 2022, "snap-2022-question-paper-by-cracku.pdf", "Third-party, unverified."),
        (22, "SNAP 2023 paper", 2023, "snap-2023-question-paper-by-cracku.pdf", "Third-party, unverified."),
        (23, "SNAP 2024 paper", 2024, "snap-2024-question-paper-by-cracku.pdf", "Third-party, unverified."),
        (24, "SIBM Pune mock", 2026, "snap-mock-test-by-sibm-pune.pdf", "Mock paper, not a PYQ."),
    ]
    for n, title, year, filename, note in pdf:
        cfg[str(n)] = {
            "title": title,
            "group": "pdf",
            "badge": "MOCK" if n == 24 else "PDF",
            "pattern": "Legacy · 3 sections",
            "year": year,
            "source": "SIBM Pune" if n == 24 else "Cracku",
            "sourcePdf": f"../06_Mock_Tests/PYQ_PDFs/{filename}",
            "note": note,
            "memory": False,
            "verified": False,
        }

    apti = [
        (25, "SNAP 2024 — verified PYQ paper", 2024, "snap-2024", "Verified third-party PYQ."),
        (26, "SNAP 2022 — verified PYQ paper", 2022, "snap-2022", "Verified third-party PYQ."),
        (27, "SNAP 2023 · 10 Dec Slot 1 (31Q)", 2023, "snap-2023-10th-dec-slot-1-memory-based", "Memory-based third-party PYQ."),
        (28, "SNAP 2023 · 10 Dec Slot 2 (18Q)", 2023, "snap-2023", "Memory-based third-party PYQ."),
        (29, "SNAP 2023 · 17 Dec (15Q)", 2023, "snap-2023", "Memory-based third-party PYQ."),
    ]
    for n, title, year, slug, note in apti:
        cfg[str(n)] = {
            "title": title,
            "group": "verified-pyq",
            "badge": "PYQ",
            "pattern": "Legacy · 3 sections",
            "year": year,
            "source": "Apti4All",
            "sourceUrl": f"https://www.apti4all.com/cat-mba/previous-year-papers/snap/{slug}",
            "note": note,
            "memory": n in (27, 28, 29),
            "verified": True,
        }

    attached = [
        (30, "SNAP 2020 paper", 2020, "SNAP_2020_Solutions.pdf", False, "Third-party, unverified."),
        (31, "SNAP 2022 paper", 2022, "SNAP_2022_Solutions.pdf", False, "Third-party, unverified."),
        (32, "SNAP 2023 paper", 2023, "SNAP_2023_Solutions.pdf", False, "Third-party, unverified."),
        (33, "SNAP 2024 question paper", 2024, "SNAP_2024_Question_Paper.pdf", False, "Paper-only PDF; answers paired from the 2024 solutions PDF."),
        (34, "SNAP 2024 paper + solutions", 2024, "SNAP_2024_Solutions.pdf", False, "Third-party, unverified."),
        (35, "SNAP 2025 memory-based questions", 2025, "SNAP_2025_Memory_based_Questions_with_Solutions.pdf", True, "Recalled questions; many have no options and are paper-only."),
        (36, "SNAP 2025 Test 1 Slot 1", 2025, "SNAP_2025_Slot1_Question_Paper_Solutions.pdf", False, "Third-party, unverified."),
        (37, "SNAP 2025 Test 2 (memory-based)", 2025, "SNAP_2025_Test2_Memory_based_Solutions.pdf", True, "Recalled short set."),
    ]
    for n, title, year, filename, memory, note in attached:
        cfg[str(n)] = {
            "title": title,
            "group": "attached",
            "badge": "MEMORY" if memory else "PDF",
            "pattern": "Legacy · 3 sections",
            "year": year,
            "source": "Attached PDF",
            "sourcePdf": f"../../SNAP_Attachments/{filename}",
            "note": note,
            "memory": memory,
            "verified": False,
        }

    for source in time_sources or []:
        meta = source.get("meta", {})
        mock_no = meta.get("mock")
        if not mock_no:
            continue
        cfg[str(mock_no)] = {
            "title": meta.get("title", f"TIME Mock Test {mock_no}"),
            "group": "time",
            "badge": "TIME",
            "pattern": meta.get("pattern", "SNAP 2026 · 4 sections"),
            "year": meta.get("year", 2026),
            "source": meta.get("source", "TIME"),
            "sourceUrl": meta.get("url"),
            "note": meta.get("note", "Third-party TIME mock; answers from TIME solutions."),
            "memory": False,
            "verified": False,
            "flags": meta.get("flags", ["TIME Mock Test"]),
        }
    return cfg


def main() -> int:
    bank = load_js(BANK_PATH, "SNAP_BANK")
    mocks = load_js(BANK_PATH, "SNAP_MOCKS")
    docs = load_js(DOCS_PATH, "SNAP_DOCS")

    time_sources = []
    for path in sorted(glob.glob(os.path.join(PORTAL, "data", "time_*.json"))):
        source = json.load(open(path, encoding="utf-8"))
        if not source.get("questions") or not source.get("meta"):
            continue
        meta = source["meta"]
        mock_no = meta.get("mock")
        if not mock_no:
            continue
        # Re-import from the source JSON so corrections propagate. Remove the
        # exact IDs this source previously owned; using a broad prefix here can
        # collide with a later TIME test (e.g. TIME vs TIME39).
        ids = source.get("ids") or [q["id"] for q in source["questions"]]
        old_ids = set(ids)
        bank = [q for q in bank if q.get("id", "") not in old_ids]
        bank.extend(source["questions"])
        mocks[str(mock_no)] = list(ids)
        time_sources.append(source)

    # The 20 original mocks are archived as documents only. Their 1,200
    # questions are removed from the runtime bank so practice does not serve
    # retired, off-difficulty material.
    archived_ids = set()
    archived_mock_numbers = []
    if os.path.exists(ARCHIVE_PATH):
        archive = json.load(open(ARCHIVE_PATH, encoding="utf-8"))
        archived_ids = set(archive.get("ids", []))
        archived_mock_numbers = list(archive.get("mocks", []))
        for mock_no in archived_mock_numbers:
            mocks.pop(str(mock_no), None)
    if archived_ids:
        bank = [q for q in bank if q.get("id") not in archived_ids]

    # Remove broken non-TIME PDF-derived items from the runtime bank. The
    # manifest keeps the removal idempotent and prevents a source rebuild from
    # silently reintroducing an item that has no options or answer key. A
    # five-option item is normalized to four when the fifth option is not the
    # answer; otherwise it is removed. TIME questions are never modified here.
    cleanup = {}
    if os.path.exists(CLEANUP_PATH):
        cleanup = json.load(open(CLEANUP_PATH, encoding="utf-8"))
    removed_manifest = set(cleanup.get("removed_broken_pdf", {}))
    trimmed_manifest = set(cleanup.get("five_option_trimmed", []))
    bank_ids = {q.get("id") for q in bank}
    removed_ids = set(removed_manifest)
    trimmed_ids = trimmed_manifest & bank_ids
    for q in bank:
        qid = q.get("id", "")
        if qid.startswith("TIME"):
            continue
        if qid in removed_manifest:
            continue
        opts = q.get("options") or []
        ans = q.get("answer")
        valid_answer = (isinstance(ans, int) and not isinstance(ans, bool) and 0 <= ans <= 3)
        was_five = len(opts) == 5 and valid_answer
        if was_five:
            q["options"] = opts[:4]
            opts = q["options"]
        if (was_five or qid in trimmed_manifest) and len(opts) == 4 and valid_answer:
            q["warnings"] = ["five-option-trimmed"]
            trimmed_ids.add(qid)
        if (len(opts) != 4 or not valid_answer
                or any(any(p in str(o).lower() for p in PLACEHOLDERS) for o in opts)
                or not (q.get("stem") or "").strip()):
            removed_ids.add(qid)
    trimmed_ids -= removed_ids
    if removed_ids:
        bank = [q for q in bank if q.get("id") not in removed_ids]
        for mock_no in list(mocks):
            mocks[mock_no] = [qid for qid in mocks[mock_no] if qid not in removed_ids]

    # Apply curated stem/option/explanation repairs. These are source-checked
    # reconstructions for PDF items whose first line was truncated, plus a few
    # questions whose source printed the sentence in fragments. Never apply a
    # repair to a TIME question.
    repairs = {}
    if os.path.exists(REPAIRS_PATH):
        repairs = json.load(open(REPAIRS_PATH, encoding="utf-8"))
    applied_repairs = []
    for q in bank:
        qid = q.get("id", "")
        if qid.startswith("TIME"):
            continue
        repair = repairs.get(qid)
        if not repair:
            continue
        for key in ("stem", "options", "answer", "explanation", "shortcut"):
            if key in repair:
                q[key] = repair[key]
        applied_repairs.append(qid)
    missing_repairs = sorted(set(repairs) - {q.get("id") for q in bank})

    for q in bank:
        strip_generated_fields(q)
        q["stem"] = math_to_text(q.get("stem", ""))
        q["options"] = [math_to_text(o) for o in (q.get("options") or [])]
        q["explanation"] = math_to_text(q.get("explanation", ""))
        q["shortcut"] = math_to_text(q.get("shortcut", ""))
        q["origin"] = origin_for(q.get("id", ""))

    at32_fixed = fix_at32_sections(bank)

    by_id = {q["id"]: q for q in bank}
    for q in bank:
        q["quiz_ready"] = quiz_ready(q)
        if q["id"] in trimmed_ids:
            q["warnings"] = ["five-option-trimmed"]
        elif q["quiz_ready"] and len(q["options"]) == 5:
            q["warnings"] = ["five-option"]

    # Mark duplicate copies for the practice listing. They stay in the bank
    # because mock sets may reference a specific source copy.
    groups: dict[str, list[dict]] = defaultdict(list)
    for q in bank:
        key = normalize_stem(q.get("stem", ""))
        if key:
            groups[key].append(q)
    duplicate_groups = {key: qs for key, qs in groups.items() if len(qs) > 1}
    duplicate_copies = 0
    for qs in duplicate_groups.values():
        ordered = sorted(qs, key=canonical_sort_key)
        canonical = ordered[0]["id"]
        for q in ordered[1:]:
            q["duplicate_of"] = canonical
            duplicate_copies += 1

    # Never let a paper-only question into a timed set.
    for mock_no in list(mocks):
        mocks[mock_no] = [qid for qid in mocks[mock_no] if by_id.get(qid, {}).get("quiz_ready")]

    cfg = mock_config(time_sources)
    mock_meta = {}
    for n in sorted(int(key) for key in mocks):
        ids = mocks.get(str(n), [])
        base = cfg.get(str(n))
        if not base:
            continue
        questions = len(ids)
        minutes = min(60, max(3, questions))
        mock_meta[str(n)] = {
            **base,
            "docBase": f"06_Mock_Tests/Mock_{n:02d}/",
            "questions": questions,
            "minutes": minutes,
            "isFull": questions >= 60,
        }

    section_counts = Counter(q["section"] for q in bank)
    difficulty_counts = Counter(q.get("difficulty") for q in bank)
    origin_counts = Counter(q["origin"] for q in bank)
    group_counts = Counter()
    for n, meta in mock_meta.items():
        group_counts[meta["group"]] += meta["questions"]

    ap = [q for q in bank if q["origin"] == "pyq-apti4all"]
    pyq_by_year = Counter(str(q.get("year")) for q in ap if q.get("year"))
    ap_memory = sum(1 for q in ap if q.get("memory_based"))

    meta = {
        "version": 2,
        "builtAt": datetime.now().astimezone().isoformat(timespec="seconds"),
        "counts": {
            "bank": len(bank),
            "quizReady": sum(1 for q in bank if q["quiz_ready"]),
            "uniquePractice": sum(1 for q in bank if q["quiz_ready"] and not q.get("duplicate_of")),
            "paperOnly": sum(1 for q in bank if not q["quiz_ready"]),
            "duplicateCopies": duplicate_copies,
            "duplicateGroups": len(duplicate_groups),
            "mocks": len(mock_meta),
            "activeMocks": sum(1 for m in mock_meta.values() if not m.get("archived")),
            "archivedMocks": sum(1 for m in mock_meta.values() if m.get("archived")),
            "archivedOriginalMocks": len(archived_mock_numbers),
            "archivedOriginalQuestions": len(archived_ids),
            "brokenPdfRemoved": len(removed_ids),
            "questionRepairs": len(applied_repairs),
            "docs": len(docs),
            "csvDocuments": sum(1 for p in docs if p.lower().endswith(".csv")),
            "topicNotes": sum(1 for t in docs.values() if "## 1. Concept" in t),
            "original": origin_counts.get("original", 0),
            "verifiedPyq": origin_counts.get("pyq-apti4all", 0),
            "officialPyq": 0,
            "memoryBased": sum(1 for q in bank if q.get("memory_based")),
            "bySection": dict(section_counts),
            "byDifficulty": dict(difficulty_counts),
            "byOrigin": dict(origin_counts),
            "byMockGroup": dict(group_counts),
        },
        "mocks": mock_meta,
        "pyq": {
            "official": 0,
            "verified": origin_counts.get("pyq-apti4all", 0),
            "memoryBased": ap_memory,
            "byYear": dict(sorted(pyq_by_year.items())),
        },
    }

    with open(BANK_PATH, "w", encoding="utf-8") as fh:
        fh.write("/* Generated from the SNAP workspace. Normalized question bank + labelled PYQ mocks. */\n")
        fh.write("window.SNAP_BANK = ")
        json.dump(bank, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\nwindow.SNAP_MOCKS = ")
        json.dump(mocks, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")

    with open(META_PATH, "w", encoding="utf-8") as fh:
        fh.write("/* Generated by Exam_Portal/tools/build_data.py. Do not hand-edit. */\n")
        fh.write("window.SNAP_META = ")
        json.dump(meta, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")

    report = {
        "builtAt": meta["builtAt"],
        "counts": meta["counts"],
        "at32_sections_fixed": at32_fixed,
        "archived_mock_questions_removed": len(archived_ids),
        "broken_pdf_questions_removed": len(removed_ids),
        "broken_pdf_removed_ids": sorted(removed_ids),
        "five_option_trimmed": sorted(trimmed_ids),
        "question_repairs_applied": sorted(applied_repairs),
        "question_repairs_missing": missing_repairs,
        "paper_only_ids": [q["id"] for q in bank if not q["quiz_ready"]],
        "five_option_ids": [q["id"] for q in bank if q.get("warnings")],
        "duplicate_groups": {k: [q["id"] for q in v] for k, v in duplicate_groups.items()},
        "mock_sizes": {n: len(ids) for n, ids in sorted(mocks.items(), key=lambda kv: int(kv[0]))},
    }
    with open(REPORT_PATH, "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=2)

    print("Normalized portal data")
    print("----------------------")
    print(f"Questions:       {len(bank):,}")
    print(f"Quiz-ready:      {meta['counts']['quizReady']:,}")
    print(f"Unique practice: {meta['counts']['uniquePractice']:,}")
    print(f"Paper-only:      {meta['counts']['paperOnly']:,}")
    print(f"Duplicate copies:{meta['counts']['duplicateCopies']:,}")
    print(f"Mocks:           {meta['counts']['mocks']} ({sum(m['questions'] for m in mock_meta.values())} quiz IDs)")
    print(f"Documents:       {meta['counts']['docs']} ({meta['counts']['csvDocuments']} CSV)")
    print(f"AT32 sections fixed: {at32_fixed}")
    print(f"Wrote {BANK_PATH}")
    print(f"Wrote {META_PATH}")
    print(f"Wrote {REPORT_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
