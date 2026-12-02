---
name: TIME Test Extractor
description: Extract TIME (time4education.com) mock tests, questions, answer keys and solutions from a logged-in browser session, then import them into the SNAP Exam Portal as a labelled TIME mock. Use this skill whenever the user asks to scrape or pull a TIME test, TIME Study Practice test, OMET/SNAP/CMAT/CET mock, test reference such as OMET1002701, "On the pattern of SNAP", TIME question paper with answers, or wants a TIME mock added to the SNAP portal with flags. Covers test-details capture, solution-image discovery, OCR answer extraction, LaTeX/fraction cleanup, figure handling and portal provenance.
compatibility: Requires a browser automation tool with access to the user's authenticated TIME session (Playwright MCP, Chrome DevTools, or equivalent). macOS Vision OCR is optional and requires `swift`; Python 3 is required for the import script.
---

# TIME Test Extractor

Use this skill to turn a TIME test the user can already access into a clean, labelled mock in the local SNAP Exam Portal.

The output is not just a text dump. It should be a reproducible local package:

- a source JSON with 60 questions, options, answers, explanations and figures;
- `06_Mock_Tests/Mock_<NN>/` documents: paper, key, solutions and analysis;
- a new `TIME` mock card in the portal;
- `TIME` provenance flags on the questions and mock;
- a validation report with zero raw LaTeX or missing answers.

## Non-negotiables

1. **Only use the user's own authenticated TIME account.** Do not scrape another person's account, shared credentials, or a test the user cannot legitimately open.
2. **Do not bypass authentication, paywalls, proctoring or access controls.** If the session is expired or the test is locked, stop and ask the user to sign in or unlock it.
3. **Do not submit a live test** unless the user explicitly asks you to. The solutions endpoint normally works while the test is still in progress; use it instead of submitting. Submitting consumes the attempt.
4. **Keep the content local and personal.** TIME material is third-party and copyrighted. Label it clearly, do not present it as official SIU content, and do not redistribute it.
5. **Never commit cookies, JWTs, `webtesttoken` values or account identifiers.** Use the browser context; do not copy tokens into files or chat.
6. **Do not fabricate answers.** If OCR is unclear, inspect the solution image or leave the item flagged for review. Never guess silently.

## Prerequisites

- A browser automation tool connected to the user's logged-in browser (preferably Playwright MCP with the existing Brave/Chrome profile).
- The TIME test reference, e.g. `OMET1002701`, and its pattern/date from the test list.
- Python 3 and the SNAP repo.
- Optional on macOS: `swift` for Vision OCR (`scripts/ocr.swift`).
- A target mock number in the portal, e.g. `38`.

If the browser is not already connected, the setup is covered in `references/time-api-notes.md` under "Browser connection".

## Workflow

### 1. Locate the test

Open the TIME Study Practice test list, normally:

`https://time4education.com/shp/study_practice/tests/level/OMETs`

Find the row for the requested reference and confirm the pattern and date. Useful Playwright locator:

```js
tr:has-text("OMET1002701")
```

If the row says **Resume Test**, the test is in progress. If it says **Start Test**, the user has not started it. Either is fine for extraction; do not submit it.

### 2. Open the test and capture its details

Click **Resume Test** / **Start Test**, accept the instructions checkbox, then click **Continue Test**. A new tab opens at `onlineexam.time4education.com/take?...`.

Capture the response from:

```text
GET https://time4education.onlinetestpanel.com/student/livetest/get-test-details/1/1/<TEST_ID>/undefined?webtesttoken=<TOKEN>
```

With Playwright, wait for the response around the transition:

```js
const details = await page.waitForResponse(r =>
  r.url().includes('get-test-details') && r.status() === 200
);
const payload = await details.json();
```

Save the JSON under a temporary folder, for example:

```text
.time-scrape/OMET1002701/details.json
```

The payload contains exactly what you need for the paper:

- `data._id.$oid` — internal test ID;
- `data.test_name`, `data.test_time_limit`, `data.max_score`;
- `data.sections[]` — section names and counts;
- `data.subjects[].questions[]` — `question`, `opt1`–`opt4`, passage text, option HTML, and image data URLs.

It does **not** contain the answer key.

### 3. Fetch the solution index

From the same authenticated page, call the report solutions endpoint. This works without submitting the test:

```js
const solutions = await page.evaluate(async (testRef) => {
  const r = await fetch(
    `/shp/api/study_practice/tests/report/solutions?test_ref=${encodeURIComponent(testRef)}`,
    { credentials: 'include' }
  );
  return r.json();
}, 'OMET1002701');
```

Save it as `.time-scrape/<TEST_REF>/solutions.json`.

The shape is:

```json
{
  "success": true,
  "data": {
    "test_ref": "OMET1002701",
    "sections": {
      "1": { "1": "/shp/api/solutions?file=...Q1S.png", "...": "..." },
      "2": { "...": "..." }
    }
  }
}
```

Each question has a **solution image**, not a text answer. The solution image normally ends with `Choice (A/B/C/D)`.

If the endpoint returns `401 Unauthorized`, the session/cookie is missing. Do not try to copy cookies from disk; use the browser context or ask the user to sign in.

### 4. Download the solution images

Use a CDP download directory and a browser-side fetch so the request carries the authenticated cookies:

```js
const client = await page.context().newCDPSession(page);
await client.send('Page.setDownloadBehavior', {
  behavior: 'allow',
  downloadPath: '/absolute/path/to/.time-scrape/OMET1002701/solutions'
});

for (const item of flatSolutionMap) {
  await page.evaluate(async ({ url, name }) => {
    const r = await fetch(url);
    const blob = await r.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = name; // Q1S.png ... Q60S.png
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  }, item);
  await new Promise(r => setTimeout(r, 120));
}
```

Downloading the images directly with `curl` will usually fail with `401`; the browser context is the authenticated client.

If CDP downloads are unstable, fetch each image in `page.evaluate` and return base64 one batch at a time, then decode locally. Keep the images out of git.

### 5. OCR the solutions

On macOS, use the bundled Vision OCR script:

```bash
swift .opencode/skills/time-test-extractor/scripts/ocr.swift \
  .time-scrape/OMET1002701/solutions/Q*S.png \
  > .time-scrape/OMET1002701/ocr.jsonl
```

The script emits one JSON object per image:

```json
{"file":"Q1S.png","text":"... Choice (A)"}
```

Parse the **last** `Choice (X)` occurrence per question. The last occurrence is usually the final answer; earlier occurrences may be discussion of wrong choices.

OCR is fallible. In the reference import, one question did not OCR a `Choice` line (the answer was visible in the image as `Choice (B)`). Inspect that image with an image-capable reader or open it, then add a manual override. Do not guess.

### 6. Build the source JSON and mock documents

Use the bundled script as a starting point:

```bash
python3 .opencode/skills/time-test-extractor/scripts/extract_time_test.py \
  --details .time-scrape/OMET1002701/details.json \
  --ocr .time-scrape/OMET1002701/ocr.jsonl \
  --test-ref OMET1002701 \
  --mock 38 \
  --title "TIME Mock Test · OMET1002701" \
  --date 7/10/2026
```

It writes:

- `Exam_Portal/data/time_<ref>.json`;
- `06_Mock_Tests/Mock_<NN>/Question_Paper.md`;
- `Answer_Key.md`;
- `Detailed_Solutions.md`;
- `Performance_Analysis.md`;
- figure images under `Exam_Portal/assets/time/`.

The script cleans common LaTeX/fraction markup. If the portal already contains a generic TIME merge in `build_data.py`, the JSON is picked up automatically. Otherwise follow `references/portal-import.md` to add the mock config and merge.

### 7. Add portal flags and provenance

Every imported item must carry:

- mock metadata `group: "time"`;
- `badge: "TIME"`;
- `flags: ["TIME Mock Test"]`;
- question `origin: "time-mock"`;
- source string naming TIME and the test reference;
- a clear note that it is **third-party, not official SIU**.

The portal's `ORIGIN_INFO` should render a `TIME` badge, and the mock catalog should show a `TIME mock tests` group. Do not label these questions as official PYQs.

### 8. Clean math and rebuild

Apply the shared math cleaner to all stems, options and explanations. The Python cleaner is `Exam_Portal/tools/math_text.py`; the Markdown reader has a matching JS converter in `app.js`.

Then run:

```bash
python3 Exam_Portal/tools/build.py
python3 Exam_Portal/tools/validate_data.py
```

`build.py` refreshes docs, questions, meta and README stats; `validate_data.py` must report **0 errors**. Warnings for existing five-option or duplicate questions are unrelated unless the new import introduces them.

### 9. QA checklist

- 60 questions, 10 English / 20 LR / 20 Quant / 10 Ethics.
- Every question has exactly four options and an answer index `0–3`.
- Answer letters match the solution images; spot-check all OCR-derived answers.
- No raw `\(`, `\)`, `\frac`, `\dfrac`, `\tfrac` survives in the bank or rendered docs.
- Figure questions have an `image` path and the image exists.
- The mock card shows `TIME` and the correct question/time count.
- The timed quiz opens, shows figures, submits and produces a result.
- `Mock_<NN>` documents exist and render in the portal reader.
- `validate_data.py` reports 0 errors.

## Reference files

- `references/time-api-notes.md` — browser connection, TIME endpoints, selectors, response shapes, edge cases and the no-submit rule.
- `references/portal-import.md` — source JSON schema, `build_data.py` integration, mock metadata, flags and document layout.
- `scripts/ocr.swift` — macOS Vision OCR for solution images.
- `scripts/extract_time_test.py` — generic importer from a captured `get-test-details` payload plus OCR output.

## Common failure modes

| Symptom | Cause | Action |
|---|---|---|
| `401 Unauthorized` on `/shp/api/solutions` | Request made outside the authenticated browser context | Fetch from `page.evaluate` with `credentials: 'include'`; do not copy tokens. |
| `get-test-details` missing | Test not opened yet or network capture started too late | Reload the test page while waiting for the response. |
| Solutions endpoint has no URLs | Paper's solutions are not published yet | Check the attempted-test analysis page; if unavailable, ask the user before submitting anything. |
| OCR has no `Choice` line | Small image, unusual font, or text outside the crop | Inspect the image directly; add a manual override. |
| Raw fractions in the portal | Data was imported without the math cleaner | Run `math_text.py` on stems/options and ensure the reader converter is current. |
| Figure question blank | Image data URL was dropped during HTML stripping | Re-extract the image to `Exam_Portal/assets/time/` and add the `image` field. |
| Duplicate IDs | Re-import with a different prefix or same test twice | Remove the prior source IDs before merging, or use a unique prefix per test. |

## Scope boundary

This skill is for extracting tests the user can already access for personal study and for adding them to the local SNAP portal. It is not for bypassing access controls, scraping other users' accounts, or redistributing TIME content.
