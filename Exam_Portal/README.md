# SNAP 2026 Exam Portal

An **offline, self-contained website** that turns the study workspace into a clickable dashboard. No server, no installation, no internet required.

## How to open

1. Open this folder in Finder.
2. **Double-click `index.html`** — it opens in your default browser (Chrome, Safari, Edge, Firefox).
3. That's it. Everything works from `file://`, including the question data.

> If you use Safari and localscripts are blocked, enable *Allow scripts from file://* or use Chrome. No files are uploaded anywhere — the portal only reads its own bundled data.

## What is inside

| Area | What you can do |
|---|---|
| **Dashboard** | Quick stats, countdown to Test 1, jump cards, your progress |
| **Study Material** | Browse all 264 Markdown documents by their workspace folder structure (subjects, PYQs, mocks, revision, planner), filter within a folder and open any file in the reader |
| **Mock Tests** | All 20 original SNAP 2026 mocks **plus 17 PYQ mocks (21–37)** built from your added PDFs: question paper, answer key, solutions, analysis sheet and a 60-minute timed quiz with −0.25 marking. Green **PYQS** pill marks the PDF-based mocks — third-party, unverified |
| **Practice Bank** | Filter the original questions by section, topic and difficulty; show/hide answers; start a 20-question timed set |
| **Previous Year Qs** | Honest PYQ status, year-wise table, provenance rules and all repository documents |
| **Revision** | All 6 revision documents + section revision maps + full formula sheet |
| **Study Planner** | 14-day master plan, checklist, CSV trackers and mock analysis method |
| **Resources** | Official sources, books, free resources and citation log |
| **Search** | Search across all 264 study notes and all 2,269 questions |

## Key features

- **In-app Markdown reader** — every `.md` file in the workspace renders as a formatted page (tables, headings, lists, collapsible answers, internal links). Clicking a link inside a note opens the next note inside the portal.
- **Timed quizzes** — 60-minute mock mode or custom 20-question practice sets. Flags, question navigator, auto-submit at time-up, score with negative marking, full review with explanations.
- **Progress tracking** — answers, flagged questions and attempt history are saved in your browser's `localStorage`. Use *Reset progress* in the sidebar to clear.
- **Backup your progress** — **⬇ Export** downloads your attempts/answers as a JSON file; keep it in [`progress/`](progress/README.md). **⬆ Import** merges a saved file back into the browser (including in another browser). Browser storage is not part of the workspace files, so export regularly.
- **Dark mode** — the ☀️/🌙 button in the top bar switches theme and remembers your choice.
- **Clickable document rows** — in *Study Material*, click anywhere on a file row (or press Enter when focused) to open the note; the **Open →** link is just a visual cue.
- **Global search** — type in the top bar and press Enter.

## Files

```
Exam_Portal/
├── index.html              ← open this
├── README.md
├── assets/
│   ├── styles.css
│   └── app.js
├── data/
│   ├── questions.js        ← 2,616 questions (1,845 original + 229 PDF + 184 verified PYQs + 347 attached-PDF PYQs) + 37 mock sets
│   └── docs.js             ← all 264 Markdown documents
└── progress/               ← put exported progress JSON backups here
```

`data/*.js` are **generated exports** of the workspace, not hand-edited content. If you change the study files, re-run the export script (kept in the build tooling) to refresh the portal.

## Important notes

- The portal displays the **same** material as the workspace — it does not replace the Markdown files.
- Questions are original study questions, **not** real SNAP previous-year papers. The PYQ area intentionally holds 0 verified questions; see [PYQ README](../04_Previous_Year_Questions/README.md).
- The exam pattern shown is the **official SNAP 2026** four-section structure.

---
**Back to:** [Workspace README](../README.md)
