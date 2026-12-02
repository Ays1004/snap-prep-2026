# Portal Import Contract

This reference explains how a TIME extraction becomes a SNAP Portal mock. It matches the current portal implementation and the generic `build_data.py` TIME loader.

## 1. Source JSON

The import script writes `Exam_Portal/data/time_<test-ref>.json`:

```json
{
  "meta": {
    "test_ref": "OMET1002701",
    "title": "TIME Mock Test · OMET1002701",
    "date": "7/10/2026",
    "source": "TIME",
    "url": "https://time4education.com/shp/study_practice/tests/level/OMETs",
    "pattern": "SNAP 2026 · 4 sections",
    "minutes": 60,
    "year": 2026,
    "mock": 39,
    "flags": ["TIME Mock Test"],
    "id_prefix": "TIME39",
    "note": "Third-party TIME mock."
  },
  "ids": ["TIME3901", "TIME3902"],
  "questions": [
    {
      "id": "TIME3901",
      "section": "English",
      "topic": "Vocabulary",
      "difficulty": "Easy",
      "stem": "Choose the word...",
      "options": ["(A) ...", "(B) ...", "(C) ...", "(D) ..."],
      "answer": 2,
      "explanation": "Choice (C) ...",
      "shortcut": "",
      "time": 60,
      "source": "TIME OMET1002701",
      "year": 2026,
      "sitting": "TIME Mock Test · OMET1002701",
      "memory_based": false,
      "image": "assets/time/TIME39_q07.png"
    }
  ]
}
```

Field rules:

- `meta.mock` must be a free portal mock number. Existing active mocks use 21–38; archived originals use 1–20. Choose the next free number.
- `meta.id_prefix` must be unique per TIME test. Use `TIME<ref digits>` or `TIME<mock>`. The current OMET1002701 import uses `TIME` because it was the first TIME set; future imports should use a unique prefix.
- `ids` must match `questions[].id` and contain all 60 IDs.
- `answer` is a zero-based index `0–3`.
- `options` must contain exactly four strings.
- `image` is optional; path is relative to `Exam_Portal/index.html`.
- `flags` is metadata for the UI/provenance; the card title should also contain “TIME Mock Test”.

## 2. Automatic build behavior

`Exam_Portal/tools/build_data.py` scans:

```text
Exam_Portal/data/time_*.json
```

For each source it:

1. reads `meta.mock`, `meta.id_prefix` and `meta.title`;
2. removes existing bank questions whose ID starts with `meta.id_prefix` (so corrections replace stale imports);
3. appends the source questions;
4. sets `SNAP_MOCKS[meta.mock] = ids`;
5. adds a `TIME` mock config automatically:

```js
{
  title: meta.title,
  group: "time",
  badge: "TIME",
  pattern: meta.pattern,
  year: meta.year,
  source: meta.source,
  sourceUrl: meta.url,
  note: meta.note,
  flags: meta.flags
}
```

This means no manual `cfg["NN"]` block is needed for a new TIME test. Just drop the JSON into `data/` and run the build.

6. cleans every question’s `stem`, `options`, `explanation` and `shortcut` with `math_text.py`;
7. assigns `origin: "time-mock"`;
8. validates `quiz_ready`, duplicates and mock references.

## 3. Portal UI requirements

If the portal already has the TIME group, nothing else is needed. Confirm these pieces exist:

- `MOCK_GROUP_INFO` has:

```js
{ key: "time", title: "TIME mock tests", desc: "..." }
```

- `ORIGIN_INFO` has:

```js
"time-mock": { label: "TIME", cls: "time" }
```

- CSS has `.badge.time` and a dark-mode override.
- Question renderers call `questionImage(q)` so `image` appears in:
  - practice rows;
  - question detail;
  - timed quiz;
  - result review.
- The active mock count includes TIME; archived originals remain excluded.

## 4. Documents

The import writes four files under `06_Mock_Tests/Mock_<NN>/`:

| File | Content |
|---|---|
| `Question_Paper.md` | Questions and options, no answers |
| `Answer_Key.md` | 60-row answer table |
| `Detailed_Solutions.md` | Question, options, answer, OCR explanation |
| `Performance_Analysis.md` | Score/timing/error template |

`build_docs.py` scans the workspace and bundles them into `docs.js`; no manual doc registration is needed. Figure questions link to `Exam_Portal/assets/time/...` with a path that resolves correctly in the reader:

```md
[View question image](../../Exam_Portal/assets/time/TIME39_q07.png)
```

## 5. Build and validation

From the repo root:

```bash
python3 Exam_Portal/tools/build.py
python3 Exam_Portal/tools/validate_data.py
```

`build.py` runs docs → data → README stats → docs again → validation. Expected result: **0 errors**. Existing warnings about five-option items or duplicate stems are unrelated unless the new import adds them.

## 6. Current reference implementation

The specific `Exam_Portal/tools/import_time_mock.py` was written for `OMET1002701` and Mock 38. It is useful as a worked example, but it expects the temporary `.playwright-mcp` capture files.

The generic skill script is:

```text
.opencode/skills/time-test-extractor/scripts/extract_time_test.py
```

Use it for new tests. It accepts `--answers` overrides for OCR failures and a unique `--id-prefix`.

## 7. What must not be committed

- `.time-scrape/` capture folders;
- cookies/JWTs/`webtesttoken` values;
- solution images used only for OCR;
- `.playwright-mcp/` browser logs and snapshots;
- `__pycache__/`.

Keep only:

- the source JSON;
- question figure images that are required to solve a question;
- the generated mock documents;
- the import script and this skill.

## 8. Final checks

- Mock card shows `TIME` and “TIME Mock Test”.
- Mock number and ID prefix do not collide with an existing test.
- 60 questions, 60 minutes, four sections.
- Answers match solution images.
- No raw LaTeX in bank or rendered docs.
- `validate_data.py` reports 0 errors.
- README/context counts are updated by the generated stats block.
