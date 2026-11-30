# PYQ / third-party PDFs

These PDFs were added from the Desktop and are kept here so the Exam Portal's **Mock Tests** page can open them directly.

| File | Label | Pages | Provenance |
|---|---|---:|---|
| `snap-2022-question-paper-by-cracku.pdf` | SNAP 2022 paper | 36 | Third-party (Cracku) — **unverified** |
| `snap-2023-question-paper-by-cracku.pdf` | SNAP 2023 paper | 36 | Third-party (Cracku) — **unverified** |
| `snap-2024-question-paper-by-cracku.pdf` | SNAP 2024 paper | 37 | Third-party (Cracku) — **unverified** |
| `snap-mock-test-by-sibm-pune.pdf` | SIBM Pune mock | 19 | Third-party mock — **not a SNAP PYQ** |

They are **not** admitted to the Verified PYQ collection in [`04_Previous_Year_Questions`](../04_Previous_Year_Questions/README.md): no SIU-released source URL was verified. The green **PYQS** pill in the portal is a browsing label for these papers, not a claim of official provenance. Use them for practice and cross-check any answer against the official pattern before relying on it.

## Turned into timed mocks

`build_pyq_mocks.py` extracts the questions, answer keys and explanations and builds:

- `06_Mock_Tests/Mock_21/` — SNAP 2022 (60/60 text-readable)
- `06_Mock_Tests/Mock_22/` — SNAP 2023 (58/60)
- `06_Mock_Tests/Mock_23/` — SNAP 2024 (55/60)
- `06_Mock_Tests/Mock_24/` — SIBM Pune (56/59)

Each has a question paper, answer key, detailed solutions and analysis sheet, and appears in the portal's **Mock Tests** tab with a **▶ Take timed quiz** button. Questions whose options are images in the PDF are marked in the paper and excluded from the timed quiz. Re-run `python3 06_Mock_Tests/PYQ_PDFs/build_pyq_mocks.py` after changing a PDF or the parser.

Copyright belongs to the respective publishers; these copies and transcriptions are for personal offline study.
