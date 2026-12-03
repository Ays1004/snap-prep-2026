#!/usr/bin/env python3
"""Build a SNAP portal TIME mock from a captured get-test-details payload + OCR.

Usage:
  python3 extract_time_test.py \
    --details .time-scrape/OMET1002701/details.json \
    --ocr .time-scrape/OMET1002701/ocr.jsonl \
    --test-ref OMET1002701 --mock 39 --date 7/10/2026 \
    --title "TIME Mock Test · OMET1002701"

Outputs:
  Exam_Portal/data/time_<ref>.json
  Exam_Portal/assets/time/<prefix>_qNN.png
  06_Mock_Tests/Mock_<NN>/Question_Paper.md
  06_Mock_Tests/Mock_<NN>/Answer_Key.md
  06_Mock_Tests/Mock_<NN>/Detailed_Solutions.md
  06_Mock_Tests/Mock_<NN>/Performance_Analysis.md

The portal's build_data.py auto-discovers Exam_Portal/data/time_*.json.
"""
from __future__ import annotations

import argparse
import base64
import html
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
TOOLS = ROOT / "Exam_Portal" / "tools"
sys.path.insert(0, str(TOOLS))
from math_text import math_to_text  # noqa: E402

SECTION_MAP = {
    "General English": "English",
    "Analytical and Logical Reasoning": "LR",
    "Quantitative and Data Interpretation and Data Sufficiency": "Quant",
    "Ethics and Morality and Values": "Ethics",
}
SECTION_LABEL = {
    "English": "General English",
    "LR": "Analytical and Logical Reasoning",
    "Quant": "Quantitative and Data Interpretation and Data Sufficiency",
    "Ethics": "Ethics and Morality and Values",
}


def strip_html(s: str) -> str:
    s = re.sub(r"<img[^>]*>", "", s or "")
    s = s.replace("<br>", "\n").replace("<br/>", "\n").replace("</p>", "\n")
    s = s.replace("</li>", "\n").replace("<li>", "- ")
    s = re.sub(r"<[^>]+>", "", s)
    s = html.unescape(s).replace("\xa0", " ")
    s = re.sub(r"[ \t]+", " ", s)
    return re.sub(r"\n\s*\n+", "\n\n", s).strip()


def extract_images(html_text: str, qno: int, image_dir: Path, prefix: str, label: str = "") -> tuple[str, list[str]]:
    found = re.findall(r'<img[^>]*src="data:image/(png|jpeg|jpg);base64,([^"]+)"', html_text or "")
    paths = []
    for i, (ext, data) in enumerate(found, 1):
        suffix = f"_{i}" if len(found) > 1 else ""
        name = f"{prefix}_q{qno:02d}{label}{suffix}.{ext}"
        image_dir.mkdir(parents=True, exist_ok=True)
        (image_dir / name).write_bytes(base64.b64decode(data))
        paths.append(f"assets/time/{name}")
    return re.sub(r"<img[^>]*>", "", html_text or ""), paths


def topic_for(section: str, question: str) -> str:
    t = question.lower()
    if section == "English":
        if any(k in t for k in ("pronoun", "preposition", "verb", "grammar", "voice", "reported speech", "clause", "article", "adverb", "noun")):
            return "Grammar"
        if any(k in t for k in ("spelt", "spelling", "correctly spelt", "meaning", "phrase", "idiom")):
            return "Vocabulary"
        if any(k in t for k in ("sentence", "error", "erroneous", "correct form")):
            return "Sentence Correction"
        return "General English"
    if section == "LR":
        if any(k in t for k in ("syllog", "conclusion", "assumption", "inference")):
            return "Syllogisms"
        if any(k in t for k in ("course of action", "argument", "strengthen", "weaken")):
            return "Logical Deductions"
        if any(k in t for k in ("sitting", "row", "arrangement", "seated")):
            return "Seating Arrangements"
        if any(k in t for k in ("north", "south", "east", "west", "km")):
            return "Directions"
        if any(k in t for k in ("series", "sequence", "next term", "pattern")):
            return "Sequences and Series"
        if any(k in t for k in ("clock", "calendar", "day of the week")):
            return "Analytical Puzzles"
        if any(k in t for k in ("mother", "father", "sister", "brother", "relation", "cousin")):
            return "Blood Relations"
        if any(k in t for k in ("data sufficiency", "statement i", "statement ii")):
            return "Data Sufficiency"
        return "Logical Deductions"
    if section == "Quant":
        if any(k in t for k in ("profit", "loss", "discount", "interest", "ratio", "average", "speed", "work", "mixture", "percentage")):
            return "Arithmetic"
        if any(k in t for k in ("number", "hcf", "lcm", "divis", "remainder", "factor")):
            return "Number System"
        if any(k in t for k in ("triangle", "circle", "area", "volume", "geometry", "angle", "parallel", "cylinder")):
            return "Geometry and Mensuration"
        if any(k in t for k in ("probability", "permutation", "combination")):
            return "Modern Mathematics"
        if any(k in t for k in ("equation", "root", "quadratic", "log", "algebra")):
            return "Algebra"
        if any(k in t for k in ("table", "chart", "graph", "data")):
            return "Data Interpretation"
        return "Quantitative Aptitude"
    return "Ethics & Values"


def difficulty_for(section: str, n: int) -> str:
    if section == "English":
        return "Easy" if n <= 5 else "Moderate"
    if section == "Quant":
        return "Moderate" if n <= 50 else "Difficult"
    return "Moderate"


def load_ocr(path: Path) -> dict[int, str]:
    ocr: dict[int, str] = {}
    raw = path.read_text(encoding="utf-8").strip()
    if not raw:
        return ocr
    rows = []
    if raw.startswith("["):
        rows = json.loads(raw)
    else:
        for line in raw.splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError:
                continue
    for row in rows:
        m = re.search(r"Q(\d+)S", str(row.get("file", "")))
        if m:
            ocr[int(m.group(1))] = str(row.get("text", "")).strip()
    return ocr


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--details", required=True)
    ap.add_argument("--ocr", required=True)
    ap.add_argument("--test-ref", required=True)
    ap.add_argument("--mock", required=True, type=int)
    ap.add_argument("--title", default="")
    ap.add_argument("--date", default="")
    ap.add_argument("--source", default="TIME")
    ap.add_argument("--url", default="https://time4education.com/shp/study_practice/tests/level/OMETs")
    ap.add_argument("--id-prefix", default="")
    ap.add_argument("--answers", help="Optional JSON map of question number to A-D for OCR overrides")
    ap.add_argument("--out-json", default="")
    ap.add_argument("--mock-dir", default="")
    ap.add_argument("--image-dir", default="Exam_Portal/assets/time")
    args = ap.parse_args()

    details = json.load(open(args.details, encoding="utf-8"))["data"]
    ocr = load_ocr(Path(args.ocr))
    overrides = json.loads(Path(args.answers).read_text()) if args.answers else {}
    overrides = {int(k): str(v).upper() for k, v in overrides.items()}
    title = args.title or f"TIME Mock Test · {args.test_ref}"
    prefix = args.id_prefix or f"TIME{args.mock:02d}"
    image_dir = ROOT / args.image_dir
    mock_dir = ROOT / (args.mock_dir or f"06_Mock_Tests/Mock_{args.mock:02d}")
    out_json = ROOT / (args.out_json or f"Exam_Portal/data/time_{args.test_ref}.json")
    mock_dir.mkdir(parents=True, exist_ok=True)

    questions = []
    n = 0
    for subject in details["subjects"]:
        section = SECTION_MAP[subject["name"]]
        for q in subject["questions"]:
            n += 1
            stem_html, images = extract_images(q.get("question", ""), n, image_dir, prefix)
            passage = "\n".join(strip_html(p.get("passage", "")) for p in q.get("passage_desc", []))
            question_text = strip_html(stem_html)
            stem = strip_html(passage + "\n" + stem_html) or "Refer to the image for this question."
            options, option_images = [], []
            for i in range(1, 5):
                opt_html, opt_imgs = extract_images(q.get(f"opt{i}", ""), n, image_dir, prefix, f"_opt{chr(64+i)}")
                text = strip_html(opt_html)
                options.append(text or (f"See option {chr(64+i)} diagram" if opt_imgs else ""))
                option_images.append(opt_imgs[0] if opt_imgs else None)
            if len(options) != 4 or any(not o for o in options):
                raise SystemExit(f"Q{n} has invalid options: {options}")
            explanation = re.sub(r"[ \t]+", " ", ocr.get(n, "")).strip()
            matches = re.findall(r"Choice\s*\(?([A-Da-d])\)?", explanation)
            letter = overrides.get(n) or (matches[-1].upper() if matches else None)
            if not letter:
                raise SystemExit(
                    f"Q{n}: no Choice (A-D) in OCR. Inspect Q{n}S.png and pass "
                    f"--answers '{{\"{n}\":\"X\"}}' or a JSON override file."
                )
            if letter not in "ABCD":
                raise SystemExit(f"Q{n}: invalid answer override {letter!r}")
            qobj = {
                "id": f"{prefix}{n:02d}",
                "section": section,
                "topic": topic_for(section, question_text or stem),
                "difficulty": difficulty_for(section, n),
                "stem": math_to_text(stem),
                "options": [math_to_text(f"({chr(65+i)}) {o}") for i, o in enumerate(options)],
                "answer": ord(letter) - 65,
                "explanation": math_to_text(explanation) or f"Correct option is ({letter}).",
                "shortcut": "",
                "time": 60,
                "source": f"{args.source} {args.test_ref}",
                "year": 2026,
                "sitting": title,
                "memory_based": False,
                "image": images[0] if images else None,
            }
            if any(option_images):
                qobj["option_images"] = option_images
            if len(images) > 1:
                qobj["images"] = images
            questions.append(qobj)

    if len(questions) != 60:
        raise SystemExit(f"Expected 60 questions, got {len(questions)}")

    meta = {
        "test_ref": args.test_ref,
        "title": title,
        "date": args.date,
        "source": args.source,
        "url": args.url,
        "pattern": "SNAP 2026 · 4 sections",
        "minutes": 60,
        "year": 2026,
        "mock": args.mock,
        "flags": ["TIME Mock Test"],
        "id_prefix": prefix,
        "note": "Third-party TIME mock. Questions transcribed from the user's TIME account; answers from TIME's solution images.",
    }
    out_json.parent.mkdir(parents=True, exist_ok=True)
    json.dump(
        {"meta": meta, "ids": [q["id"] for q in questions], "questions": questions},
        open(out_json, "w", encoding="utf-8"),
        ensure_ascii=False,
        indent=2,
    )

    def opts(q):
        lines = []
        opt_imgs = q.get("option_images") or []
        for i, o in enumerate(q["options"]):
            suffix = f" [View diagram](../../Exam_Portal/{opt_imgs[i]})" if i < len(opt_imgs) and opt_imgs[i] else ""
            lines.append(f"- {o}{suffix}")
        return "\n".join(lines)

    def img(q):
        return f"\n[View question image](../../Exam_Portal/{q['image']})\n" if q.get("image") else ""

    paper = [
        f"# SNAP 2026 — {title}", "",
        "> 🧪 **Third-party TIME mock** imported from the user's TIME account. "
        "This is not an official SIU paper. Answers are from TIME's own solution images.", "",
        f"- **Test reference:** {args.test_ref}",
        f"- **Date:** {args.date or '—'}",
        "- **Questions:** 60 · **Time:** 60 minutes · **Maximum marks:** 60",
        "- **Marking:** +1 correct, −0.25 wrong, 0 unattempted",
        "- **Sections:** General English 10, Analytical & Logical Reasoning 20, Quantitative–DI–DS 20, Ethics 10", "",
        "---",
    ]
    current = None
    for i, q in enumerate(questions, 1):
        if q["section"] != current:
            current = q["section"]
            paper += [f"## {SECTION_LABEL[current]}", ""]
        paper += [f"**Q{i}.** *{q['topic']} · {q['difficulty']} · ~60s*", "", q["stem"], "", img(q), opts(q), ""]
    (mock_dir / "Question_Paper.md").write_text("\n".join(paper).rstrip() + "\n", encoding="utf-8")

    key = ["# " + title + " — Answer Key", "", "| Q | Section | Topic | Answer | Difficulty |", "|---:|---|---|---|---|"]
    for i, q in enumerate(questions, 1):
        key.append(f"| {i} | {q['section']} | {q['topic']} | ({chr(65+q['answer'])}) | {q['difficulty']} |")
    (mock_dir / "Answer_Key.md").write_text("\n".join(key) + "\n", encoding="utf-8")

    sol = ["# " + title + " — Detailed Solutions", "", "> Third-party TIME mock. Explanations are transcribed from TIME's solution images (OCR); minor OCR artifacts may remain.", ""]
    for i, q in enumerate(questions, 1):
        sol += [f"### Q{i} — {q['topic']} · {q['difficulty']} — answer ({chr(65+q['answer'])})", "", q["stem"], "", img(q), opts(q), "", f"**Answer: ({chr(65+q['answer'])})** — {q['explanation']}", ""]
    (mock_dir / "Detailed_Solutions.md").write_text("\n".join(sol).rstrip() + "\n", encoding="utf-8")

    analysis = [
        f"# {title} — Performance Analysis", "",
        "> Fill this after attempting the timed set. Third-party TIME mock, not an official SNAP paper.", "",
        "## 1. Score summary", "",
        "| Section | Questions | Correct | Wrong | Blank | Score |",
        "|---|---:|---:|---:|---:|---:|",
        "| General English | 10 |  |  |  |  |",
        "| Analytical & Logical Reasoning | 20 |  |  |  |  |",
        "| Quantitative–DI–DS | 20 |  |  |  |  |",
        "| Ethics, Morality & Values | 10 |  |  |  |  |",
        "| **Total** | **60** |  |  |  |  |", "",
        "## 2. Timing", "",
        "| Section | Target | Actual |",
        "|---|---:|---:|",
        "| General English | 8–10 min |  |",
        "| Analytical & Logical Reasoning | 18–20 min |  |",
        "| Quantitative–DI–DS | 24–28 min |  |",
        "| Ethics | 5–7 min |  |", "",
        "## 3. Error tags", "",
        "- Concept gap:",
        "- Silly mistake:",
        "- Time pressure:",
        "- Guess:", "",
        "## 4. Next actions", "",
        "1. Re-solve every wrong question without looking at the solution.",
        "2. Add unresolved questions to the portal's mistake notebook.",
        "3. Pick the weakest topic and do a 20-question practice set.",
    ]
    (mock_dir / "Performance_Analysis.md").write_text("\n".join(analysis) + "\n", encoding="utf-8")

    print(f"Wrote {len(questions)} questions to {out_json}")
    print(f"Saved {sum(1 for q in questions if q.get('image'))} figure images to {image_dir}")
    print(f"Wrote mock docs to {mock_dir}")
    print("Next: python3 Exam_Portal/tools/build.py")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
