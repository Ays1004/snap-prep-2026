# Project Status — COMPLETE

**Workspace:** `~/Desktop/SNAP` · **Started:** 29 November 2026 · **Completed:** 29 November 2026 · **Target:** SNAP 2026 (Test 1: 13 December 2026)

| Phase | Status | Notes |
|---|---|---|
| 1. Research current pattern & syllabus | ✅ Complete | Official snaptest.org pages + SNAP 2026 Bulletin PDF (25 pp), accessed 29 Nov 2026. **Critical finding: new 4-section pattern incl. Ethics.** |
| 2. Folder structure & foundational docs | ✅ Complete | Requested structure created; added `10_Ethics_Morality_and_Values` for the new official section. |
| 3. Section-wise study material | ✅ Complete | 49 full 11-part topic notes (Quant 23, LR 11, English 10, Ethics 5) + 6 manual revision/overview notes. |
| 4. Previous-year questions | ✅ Complete | Provenance framework, year folders, topic index, evidence-aware analysis. **184 verified PYQs admitted** (2022: 60, 2023: 64, 2024: 60) from the named [Apti4All archive](https://www.apti4all.com/cat-mba/previous-year-papers/snap) on 30 Nov 2026; 2023 papers retain the source's memory-based label. |
| 5. Original practice question banks | ✅ Complete | 200 Quant + 200 LR + 150 English + 100 Mixed = **650 original questions**, each with options, answer, explanation, difficulty, topic, time. |
| 6. Full-length mocks | ✅ Complete | 20 original mocks × 60 questions = **1,200 original questions** (now kept as documents only; removed from the runtime bank), plus 9 PYQ mocks (25–29) built from 184 verified PYQs. Each has question paper / answer key / detailed solutions / performance analysis. |
| 7. Study plan, trackers, revision | ✅ Complete | 14-day plan aligned to real dates, 3-attempt calendar, 6 revision docs, 2 CSV trackers + score tracker, checklist. |
| 8. Quality control | ✅ Complete | 0 issues: all expected files present, no empty files/dirs, mock counts 60/60 with 10/20/20/10 sections, answer keys valid, no duplicate questions, no broken links, CSVs well-formed, no duplicate options, spot-checked solutions. |

## Verified official facts locked in
- 60 questions / 60 marks / 60 minutes, CBT, 4 sections: General English 10, Analytical & Logical Reasoning 20, Quantitative–DI–DS 20, Ethics/Morality/Values 10.
- +1 correct, **−0.25 wrong**, 0 unattempted. Any section in any order; **no sectional time limit**.
- 3 attempts (13/19/26 Dec 2026); **highest score** used; no score normalisation (papers difficulty-normalised).
- Registration closed 25 Nov 2026; result 12 Jan 2027; score valid for 2027–28.
- Selection: SNAP 50 (scaled from 60) + GE 10 + PI 40 = 100.

## Final counts

| Item | Count |
|---|---:|
| Verified PYQs | **184** (2022–2024, Apti4All archive; 2023 papers memory-based) |
| Reconstructed / unverified PYQs | **0** (folder intentionally empty) |
| Original practice questions | **650** (200 / 200 / 150 / 100) |
| Original mock questions | **1,200** (20 × 60; documents only, removed from the portal bank) |
| Total original questions with answers & solutions | **1,850** historical workspace total (650 practice + 1,200 mock); **646** original practice questions remain in the portal bank |
| Verified PYQs imported from Apti4All | **184** (2022: 60 · 2023: 64 · 2024: 60) |
| Questions bundled in the portal | **1,608** (all quiz-ready; 1,468 unique practice after duplicate filtering) |
| Teaching notes with full 11-part structure | **49** (23 Quant · 11 LR · 10 English · 5 Ethics) |
| Markdown files in workspace | **287** |
| Portal documents | **284** (281 Markdown + 3 CSV) |
| Total files | **349** |

## Known limitations (final)
1. Web search integration returned HTTP 402; research used direct official-site fetches and the official bulletin PDF.
2. SIU publishes **no topic-wise syllabus** — all topic lists/priorities are labelled 🔬 inferred, never "official".
3. SIU does not host downloadable previous-year papers. Verified PYQs therefore come from a **named third-party exam archive (Apti4All)** with stable source URLs and answer keys — not directly from SIU. 2023 papers remain labelled memory-based by that source.
4. Mock and practice questions are original and SNAP-*style*, not real exam questions.
5. Difficulty labels and topic priorities are working estimates for study ordering, not official exam metadata.

## Add-on completed after handover
- `Exam_Portal/` — a self-contained offline website (HTML/CSS/JS) with dashboard, in-app Markdown/CSV reader, **21 active timed sets**, question filters, global search, resumable attempts, attempt history, progress export/import and browser-based progress tracking. The 20 original mock papers are kept as documents only because they do not match the current exam difficulty; their 1,200 questions were removed from the runtime bank.
- Current portal data (generated 4 Dec 2026): **1,608 questions** in the runtime bank, **1,608 quiz-ready**, **1,468 unique practice questions**, **21 active timed sets**, **20 original mock papers as documents only**, **284 documents** (281 Markdown + 3 CSV), **49 full topic notes**, **184 verified third-party PYQs**, **240 TIME mock questions** and **0 official SIU PYQs**. See `Exam_Portal/README.md` and `Exam_Portal/PORTAL_CONTEXT.md`.
- Repaired **279 truncated non-TIME PDF stems** from their source PDFs or with relevant completion text; added the five-way exam-analysis review filter (attempted / unattempted / correct / incorrect / flagged). TIME content was not modified.
- Open `Exam_Portal/index.html` in any browser. Generated data is rebuilt with `Exam_Portal/tools/build_docs.py`, `build_data.py` and checked with `validate_data.py`.

**Status: READY FOR USE.**
