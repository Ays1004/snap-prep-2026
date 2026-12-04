# SNAP 2026 Exam Portal

An **offline, self-contained website** that turns the study workspace into a clickable dashboard. No server, no installation, no internet required.

## How to open

1. Open this folder in Finder.
2. **Double-click `index.html`** — it opens in your default browser (Chrome, Safari, Edge, Firefox).
3. That's it. Everything works from `file://`, including the question data.

> If you use Safari and local scripts are blocked, enable *Allow scripts from file://* or use Chrome. No files are uploaded anywhere — the portal only reads its own bundled data.

## What is inside

| Area | What you can do |
|---|---|
| **Dashboard** | Today’s focus: daily 10-question drill, weakest topic and mistake notebook, plus generated stats, next-attempt countdown and progress |
| **Study Material** | Browse all **284 documents** (281 Markdown + 3 CSV) by workspace folder, filter within a folder and open any file in the reader |
| **Mock Tests** | **21 active timed sets**: 4 TIME mocks (OMET1002701–OMET1002704), 5 verified PYQ sets (Apti4All), 4 third-party PDF mocks and 8 attached PDF sets. Filter the catalog by all / attempted / unattempted. The 20 original mock papers are kept as documents only because they do not match the current exam difficulty; their questions were removed from the runtime bank. Every active set has a paper, key, solutions, analysis sheet and a timed quiz with −0.25 marking |
| **Practice Bank** | **1,468 unique practice questions** with section/topic/difficulty filters, show/hide answers and 20-question timed sets. Duplicate copies are hidden automatically |
| **Mistakes** | Wrong, blank and flagged questions collected across attempts; mark resolved, filter and retry unresolved questions |
| **Progress** | Attempt history, best full-mock score, average accuracy, section accuracy, weakest topics and one-click weak-area practice |
| **Previous Year Qs** | Honest provenance table: **0 official SIU papers**, **184 verified third-party PYQs**, plus labelled PDF/memory-based sources |
| **Revision** | All 6 revision documents, section revision maps and the full formula sheet |
| **Study Planner** | 14-day master plan, checklist, CSV trackers and mock analysis method |
| **Resources** | Official sources, books, free resources and citation log |
| **Search** | Search across all 284 documents and 1,468 unique practice questions, with deep links to question pages |

## Current data

<!-- PORTAL_STATS:START -->
| Item | Count |
|---|---:|
| Questions in the runtime bank | **1,608** |
| Quiz-ready questions | **1,608** |
| Unique practice questions | **1,468** |
| Paper-only source questions (hidden from quizzes) | **0** |
| Duplicate copies (hidden from practice) | **140** |
| Active timed mock/PDF sets | **21** |
| Documents (Markdown + CSV) | **284** (281 Markdown + 3 CSV) |
| Full 11-part topic notes | **49** |
| Verified third-party PYQs | **184** |
| Official SIU PYQs | **0** |
<!-- PORTAL_STATS:END -->

Apti4All PYQ breakdown: 2022 **60**, 2023 **64** (memory-based), 2024 **60**. The 2023 sets are labelled memory-based by the source. PDF counts include the older three-section papers; they are practice material, not 2026 simulations.

## Key features

- **In-app Markdown + CSV reader** — every `.md` file renders as a formatted page (tables, headings, lists, collapsible answers, internal links). The three planner/tracker CSVs render as tables and can be downloaded.
- **Timed quizzes with resume** — full papers and custom practice sets. Flags, question navigator, auto-submit at time-up, negative marking, full review with explanations. An active attempt is saved to `localStorage`, survives refresh/navigation, and auto-submits if the deadline passes while the portal is closed.
- **Exam analysis filters** — after submitting, filter the review by attempted, unattempted, correct, incorrect or flagged questions, with live counts for each.
- **Daily drill + streak** — a stable 10-question mixed set for the day, drawn from active PYQ/PDF/practice questions (the original mock questions are no longer in the bank), with a completion record and streak on the dashboard.
- **Mistake notebook** — wrong, blank and flagged questions are collected automatically. Mark them resolved, filter them, or retry the unresolved ones as a set.
- **Progress that remembers** — every finished attempt stores per-question answers, correctness, flags, section stats and a section breakdown. Open **Progress** for score history, section accuracy, weakest topics and a “Practice weakest 20” set.
- **Backup your progress** — **⬇ Export** downloads your attempts/answers as a JSON file; keep it in [`progress/`](progress/README.md). **⬆ Import** merges a saved file back into the browser (including in another browser). Browser storage is not part of the workspace files, so export regularly.
- **Dark mode** — the ☀️/🌙 button in the top bar switches theme and remembers your choice.
- **Clickable document rows** — in *Study Material*, click anywhere on a file row (or press Enter when focused) to open the note.
- **Global search** — type in the top bar and press Enter; question results open a dedicated question page.

## Files

```
Exam_Portal/
├── index.html              ← open this
├── README.md
├── PORTAL_CONTEXT.md       ← architecture/context for agents and future maintainers
├── assets/
│   ├── styles.css
│   └── app.js
├── data/
│   ├── questions.js        ← 1,608 normalized questions + 21 mock sets
│   ├── docs.js             ← 284 documents (Markdown + CSV)
│   ├── meta.js             ← generated counts, provenance and mock metadata
│   ├── question_repairs.json ← curated non-TIME stem/option repairs
│   ├── archived_original_mocks.json ← retired Mock 1–20 ID manifest
│   └── bank_cleanup.json   ← removed broken PDFs + trimmed five-option IDs
├── tools/
│   ├── build.py            ← rebuild docs + questions + meta, then validate
│   ├── build_docs.py       ← regenerate docs.js from the workspace
│   ├── build_data.py       ← normalize questions, fix known metadata, write meta.js
│   ├── update_readme.py    ← refresh the generated stats block in README
│   └── validate_data.py    ← data/link integrity report
└── progress/               ← put exported progress JSON backups here
```

`data/*.js` are **generated exports**, not hand-edited content. To refresh after changing study files:

```bash
python3 Exam_Portal/tools/build.py
```

That runs `build_docs.py`, `build_data.py` and `validate_data.py`. Use `python3 Exam_Portal/tools/build.py --check` to validate without rebuilding.

`validate_data.py` should report **0 errors**. Warnings are expected only for the duplicate-stem report; five-option items are normalized to four where the answer permits.

## Agent skill

Future TIME test imports are documented in:

```text
.opencode/skills/time-test-extractor/SKILL.md
```

It covers the authenticated-browser capture, solution-image OCR, answer extraction, math cleanup and the `data/time_*.json` → `Mock_<NN>` import contract.

## Important notes

- The portal displays the **same** material as the workspace — it does not replace the Markdown files.
- Questions come from four clearly labelled sources: **original** study questions, **verified third-party PYQs** (Apti4All), **PDF-derived** sets (Cracku / SIBM / attached PDFs) and **TIME** mocks. The original 20 mocks and TIME mocks 38–41 follow the official SNAP 2026 four-section pattern; the older PDF/PYQ sets use the legacy three-section pattern.
- **Official SIU PYQs in this workspace: 0.** SIU does not publish downloadable papers. The 184 “verified” PYQs are source-checked third-party questions, not official papers. 2023 is memory-based.
- **Broken PDF questions:** 48 PDF-derived items had no printed options or answer key. They remain visible in their paper documents but were removed from the runtime bank rather than fabricated. That is why a paper can show more questions than its timed set.
- **Question repairs:** 279 non-TIME PDF-derived stems were reconstructed from their source PDFs or completed with relevant context where the printed sentence was fragmented. TIME questions were not modified.
- **Duplicate copies:** 140 exact-stem copies remain in the data so mock papers keep their original IDs, but they are hidden from the practice listing.
- **Archived mocks:** the 20 original mock papers (Mocks 1–20) are no longer shown as timed tests because their difficulty does not match the current exam. Their 1,200 questions were removed from the runtime bank; their documents remain in Study Material for reference.
- **TIME mocks:** Mocks 38–41 are **TIME Mock Tests · OMET1002701–OMET1002704**, imported from the user's TIME account on 3 Dec 2026. They follow the SNAP 2026 pattern; questions are transcribed from TIME and answers come from TIME's solution images. They are third-party mocks, not official SIU papers. The 27 figure files are stored in `assets/time/`; diagram-based options render inside the quiz.
- The exam pattern shown is the **official SNAP 2026** four-section structure: General English 10, Analytical & Logical Reasoning 20, Quantitative–DI–DS 20, Ethics/Morality/Values 10; 60 questions, 60 minutes; +1 correct, −0.25 wrong.

---
**Back to:** [Workspace README](../README.md)
