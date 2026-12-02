#!/usr/bin/env python3
"""Import the TIME OMET1002701 mock from the captured browser data.

Inputs (not committed):
  .playwright-mcp/time_test_details.json   (TIME get-test-details response)
  .playwright-mcp/time-solutions/ocr_results.jsonl (Vision OCR of solution images)

Outputs:
  Exam_Portal/data/time_omet1002701.json
  Exam_Portal/assets/time/omet1002701_qNN.png
  06_Mock_Tests/Mock_38/{Question_Paper,Answer_Key,Detailed_Solutions,Performance_Analysis}.md
"""
from __future__ import annotations

import base64
import html
import json
import os
import re

from math_text import math_to_text

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORTAL = os.path.join(ROOT, "Exam_Portal")
DETAILS = os.path.join(ROOT, ".playwright-mcp", "time_test_details.json")
OCR = os.path.join(ROOT, ".playwright-mcp", "time-solutions", "ocr_results.jsonl")
OUT_JSON = os.path.join(PORTAL, "data", "time_omet1002701.json")
IMG_DIR = os.path.join(PORTAL, "assets", "time")
MOCK_DIR = os.path.join(ROOT, "06_Mock_Tests", "Mock_38")
TEST_REF = "OMET1002701"
TEST_DATE = "7/10/2026"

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
    s = html.unescape(s)
    s = s.replace("\xa0", " ")
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n\s*\n+", "\n\n", s)
    return s.strip()


def image_paths(html_text: str, qno: int) -> tuple[str, list[str]]:
    found = re.findall(r'<img[^>]*src="data:image/(png|jpeg|jpg);base64,([^"]+)"', html_text or "")
    paths = []
    for i, (ext, data) in enumerate(found, 1):
        name = f"omet1002701_q{qno:02d}" + (f"_{i}" if len(found) > 1 else "") + f".{ext}"
        with open(os.path.join(IMG_DIR, name), "wb") as fh:
            fh.write(base64.b64decode(data))
        paths.append(f"assets/time/{name}")
    return re.sub(r"<img[^>]*>", "", html_text or ""), paths


def topic_for(section: str, stem: str) -> str:
    t = stem.lower()
    if section == "English":
        if any(k in t for k in ("pronoun", "preposition", "verb", "grammar", "voice", "reported speech", "clause", "article", "adverb", "noun")):
            return "Grammar"
        if any(k in t for k in ("spelt", "spelling", "correctly spelt")):
            return "Vocabulary"
        if any(k in t for k in ("meaning", "phrase", "idiom", "closest in meaning")):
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


def main() -> int:
    if not os.path.exists(DETAILS) or not os.path.exists(OCR):
        raise SystemExit(
            "Captured TIME source files are not present. The imported mock already lives in "
            "Exam_Portal/data/time_omet1002701.json; use build_data.py to rebuild the portal."
        )
    details = json.load(open(DETAILS, encoding="utf-8"))["data"]
    ocr = {}
    for line in open(OCR, encoding="utf-8"):
        try:
            row = json.loads(line)
        except Exception:
            continue
        m = re.search(r"Q(\d+)S", row.get("file", ""))
        if m:
            ocr[int(m.group(1))] = row.get("text", "").strip()

    os.makedirs(IMG_DIR, exist_ok=True)
    os.makedirs(MOCK_DIR, exist_ok=True)

    questions = []
    n = 0
    for subject in details["subjects"]:
        section = SECTION_MAP[subject["name"]]
        for q in subject["questions"]:
            n += 1
            stem_html, images = image_paths(q.get("question", ""), n)
            passage = "\n".join(strip_html(p.get("passage", "")) for p in q.get("passage_desc", []))
            question_text = strip_html(stem_html)
            stem = strip_html(passage + "\n" + stem_html)
            if not stem:
                stem = "Refer to the image for this question."
            options = [strip_html(q.get(f"opt{i}", "")) for i in range(1, 5)]
            answer_text = ocr.get(n, "")
            matches = re.findall(r"Choice\s*\(?([A-Da-d])\)?", answer_text)
            letter = matches[-1].upper() if matches else None
            if n == 38 and not letter:
                letter = "B"
            if not letter:
                raise SystemExit(f"Could not determine the answer for Q{n}")
            if len(options) != 4 or any(not o for o in options):
                raise SystemExit(f"Q{n} has an invalid option set: {options}")
            explanation = re.sub(r"[ \t]+", " ", answer_text).strip()
            if not explanation:
                explanation = f"Correct option is ({letter})."
            question = {
                "id": f"TIME{n:02d}",
                "section": section,
                "topic": topic_for(section, question_text or stem),
                "difficulty": difficulty_for(section, n),
                "stem": stem,
                "options": [f"({chr(65+i)}) {o}" for i, o in enumerate(options)],
                "answer": ord(letter) - 65,
                "explanation": explanation,
                "shortcut": "",
                "time": 60,
                "source": f"TIME {TEST_REF} · {TEST_DATE}",
                "year": 2026,
                "sitting": "TIME Mock Test · OMET1002701",
                "memory_based": False,
                "image": images[0] if images else None,
            }
            question["stem"] = math_to_text(question["stem"])
            question["options"] = [math_to_text(o) for o in question["options"]]
            question["explanation"] = math_to_text(question["explanation"])
            if len(images) > 1:
                question["images"] = images
            questions.append(question)

    if len(questions) != 60:
        raise SystemExit(f"Expected 60 questions, got {len(questions)}")

    meta = {
        "test_ref": TEST_REF,
        "title": "TIME Mock Test · OMET1002701",
        "date": TEST_DATE,
        "source": "TIME (time4education.com)",
        "url": "https://time4education.com/shp/study_practice/tests/level/OMETs",
        "pattern": "SNAP 2026 · 4 sections",
        "minutes": 60,
        "mock": 38,
        "flags": ["TIME Mock Test"],
        "note": "Third-party TIME mock on the SNAP pattern. Questions transcribed from the user's TIME account; answers from TIME's own solutions.",
    }
    payload = {"meta": meta, "ids": [q["id"] for q in questions], "questions": questions}
    with open(OUT_JSON, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, indent=2)

    def options_md(q):
        return "\n".join(f"- {o}" for o in q["options"])

    def image_md(q):
        if not q.get("image"):
            return ""
        return f"\n[View question image](../../Exam_Portal/{q['image']})\n"

    paper = [
        "# SNAP 2026 — TIME Mock Test (OMET1002701)", "",
        "> 🧪 **Third-party TIME mock** imported from the user's TIME account on 3 Dec 2026. "
        "This is not an official SIU paper. Questions follow the SNAP 2026 four-section pattern; "
        "answers are taken from TIME's own solution images.", "",
        f"- **Test reference:** {TEST_REF}",
        f"- **Date:** {TEST_DATE}",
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
        paper += [f"**Q{i}.** *{q['topic']} · {q['difficulty']} · ~60s*", "", q["stem"], ""]
        if q.get("image"):
            paper += [f"[View question image](../../Exam_Portal/{q['image']})", ""]
        paper += [options_md(q), ""]
    open(os.path.join(MOCK_DIR, "Question_Paper.md"), "w", encoding="utf-8").write("\n".join(paper).rstrip() + "\n")

    key = [
        "# TIME Mock Test (OMET1002701) — Answer Key", "",
        "| Q | Section | Topic | Answer | Difficulty |",
        "|---:|---|---|---|---|",
    ]
    for i, q in enumerate(questions, 1):
        key.append(f"| {i} | {q['section']} | {q['topic']} | ({chr(65+q['answer'])}) | {q['difficulty']} |")
    open(os.path.join(MOCK_DIR, "Answer_Key.md"), "w", encoding="utf-8").write("\n".join(key) + "\n")

    sol = [
        "# TIME Mock Test (OMET1002701) — Detailed Solutions", "",
        "> Third-party TIME mock. Explanations are transcribed from TIME's solution images (OCR); minor OCR artifacts may remain.", "",
    ]
    for i, q in enumerate(questions, 1):
        sol += [f"### Q{i} — {q['topic']} · {q['difficulty']} — answer ({chr(65+q['answer'])})", "", q["stem"], ""]
        if q.get("image"):
            sol += [f"[View question image](../../Exam_Portal/{q['image']})", ""]
        sol += [options_md(q), "", f"**Answer: ({chr(65+q['answer'])})** — {q['explanation']}", ""]
    open(os.path.join(MOCK_DIR, "Detailed_Solutions.md"), "w", encoding="utf-8").write("\n".join(sol).rstrip() + "\n")

    analysis = [
        "# TIME Mock Test (OMET1002701) — Performance Analysis", "",
        "> Fill this after attempting the timed set. This is a third-party TIME mock, not an official SNAP paper.", "",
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
        "- Guess:",
        "",
        "## 4. Next actions", "",
        "1. Re-solve every wrong question without looking at the solution.",
        "2. Add unresolved questions to the portal's mistake notebook.",
        "3. Pick the weakest topic and do a 20-question practice set.",
    ]
    open(os.path.join(MOCK_DIR, "Performance_Analysis.md"), "w", encoding="utf-8").write("\n".join(analysis) + "\n")

    print(f"Wrote {len(questions)} questions to {OUT_JSON}")
    print(f"Saved {sum(1 for q in questions if q.get('image'))} question images to {IMG_DIR}")
    print(f"Wrote mock documents to {MOCK_DIR}")
    print("Answer key:", " ".join(f"Q{i}:{chr(65+q['answer'])}" for i, q in enumerate(questions, 1)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
