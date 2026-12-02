# TIME API and Browser Notes

This reference supports the `time-test-extractor` skill. It describes the TIME surfaces observed while importing OMET1002701. TIME may change its UI or API; adapt selectors and verify endpoint shapes before trusting an import.

## 1. Browser connection

The extraction needs the user's authenticated TIME session. Prefer a Playwright MCP server connected to the user's real browser.

For an existing Brave session, Brave must have been launched with remote debugging:

```sh
open -a "Brave Browser" --args --remote-debugging-port=9222
```

Then a local MCP entry can connect with:

```sh
opencode mcp add playwright-brave --global -- \
  npx -y @playwright/mcp@latest \
  --cdp-endpoint http://127.0.0.1:9222
```

Check the browser is reachable:

```sh
curl -s http://127.0.0.1:9222/json/version
```

Do not use a fresh headless profile if the test requires the user's TIME login. A fresh profile will usually see only the public login page.

## 2. Test list

Typical page:

```text
https://time4education.com/shp/study_practice/tests/level/OMETs
```

The table contains rows such as:

```text
OMET1002701 | On the pattern of SNAP | 7/10/2026 | In Progress | Resume Test
```

Playwright locators that worked:

```js
tr:has-text("OMET1002701") button:has-text("Resume Test")
tr:has-text("OMET1002701") button:has-text("View Report")
```

The page also has status filters (`Not Attempted`, `In Progress`, `Attempted`, `All`) and a `Load more` control. Search the row by test reference rather than relying on row order.

## 3. Opening the test

After clicking Resume/Start, a new tab opens at:

```text
https://onlineexam.time4education.com/start?token=<JWT>
```

The instructions screen requires:

1. clicking the agreement checkbox;
2. clicking `Continue Test`.

The test then redirects to:

```text
https://onlineexam.time4education.com/take?token=<JWT>
```

Do not submit the test. The solutions endpoint normally works while the attempt is live.

## 4. Test details endpoint

Network request:

```text
GET https://time4education.onlinetestpanel.com/student/livetest/get-test-details/1/1/<TEST_ID>/undefined?webtesttoken=<TOKEN>
```

`<TEST_ID>` is the internal Mongo-style test id, e.g. `6ac343a2c13b4eff420eb829`. The token comes from the authenticated test page; never save it.

Response shape (abridged):

```json
{
  "status": true,
  "data": {
    "_id": { "$oid": "..." },
    "test_name": "OMET1002701",
    "test_time_limit": "60",
    "total_qs": "60",
    "max_score": 60,
    "sections": [
      { "name": "General English", "no_of_questions": 10 },
      { "name": "Analytical and Logical Reasoning", "no_of_questions": 20 },
      { "name": "Quantitative and Data Interpretation and Data Sufficiency", "no_of_questions": 20 },
      { "name": "Ethics and Morality and Values", "no_of_questions": 10 }
    ],
    "subjects": [
      {
        "name": "General English",
        "questions": [
          {
            "_id": { "$oid": "..." },
            "question": "<p>...</p>",
            "opt1": "<p>...</p>",
            "opt2": "<p>...</p>",
            "opt3": "<p>...</p>",
            "opt4": "<p>...</p>",
            "passage_desc": [{ "passage": "<p>Directions...</p>" }],
            "marks_positive": 1,
            "marks_negative": 0.25
          }
        ]
      }
    ]
  }
}
```

There is **no correct-answer field** in this payload. Do not read the `response` field as an answer key: it contains the student's current answers, not the official key.

Capture it with Playwright:

```js
const response = await page.waitForResponse(r =>
  r.url().includes('get-test-details') && r.status() === 200
);
const details = await response.json();
```

If the response was missed, reload the test page while waiting.

## 5. Solution index endpoint

From the authenticated page:

```js
const response = await page.evaluate(async (testRef) => {
  const r = await fetch(
    `/shp/api/study_practice/tests/report/solutions?test_ref=${encodeURIComponent(testRef)}`,
    { credentials: 'include' }
  );
  return { status: r.status, body: await r.json() };
}, 'OMET1002701');
```

Response:

```json
{
  "success": true,
  "data": {
    "test_ref": "OMET1002701",
    "sections": {
      "1": {
        "1": "/shp/api/solutions?file=ometSolutions%2Fimages%2FOMET1002701%2FSection-1%2FQ1S.png",
        "2": "/shp/api/solutions?file=...Q2S.png"
      },
      "2": { "11": "...Q11S.png" }
    }
  }
}
```

This endpoint is the key discovery: it provides official TIME solution images even while the test is still in progress. Do not submit the test just to obtain answers.

If the endpoint returns `401`, the request is not using the authenticated browser context. Use `page.evaluate`/`page.request` inside the logged-in page; do not copy cookies into a script.

## 6. Solution image access

Direct `curl` to `/shp/api/solutions?file=...` usually returns:

```json
{"error":"Unauthorized"}
```

Use the browser's authenticated context. A reliable method is to set a CDP download directory and trigger a blob download from the page:

```js
const client = await page.context().newCDPSession(page);
await client.send('Page.setDownloadBehavior', {
  behavior: 'allow',
  downloadPath: '/absolute/path/to/solutions'
});

await page.evaluate(async ({ url, name }) => {
  const r = await fetch(url);
  const blob = await r.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}, { url, name: 'Q1S.png' });
```

The solution images are small (often 5–120 KB). There are normally 60, named `Q1S.png` … `Q60S.png`. The section numbers in the solutions map are 1–4; the question numbers are global 1–60.

## 7. Attempted-test analysis page

For an already-attempted test, the report page exposes:

- `Solutions →`
- `Question wise analysis →`
- `Show Correct Answer`
- `View Solution`

The analysis URL includes a temporary `rid`:

```text
https://time4education.com/shp/study_practice/tests/report/analysis?rid=rid_...
```

The report page can be used to verify answers, but it is not required for extraction. The solutions endpoint is simpler and does not consume an attempt.

Report API calls seen:

```text
GET  /shp/api/study_practice/tests/report/summary?studentid=<ID>&testno=<REF>&course_id=<COURSE>
GET  /shp/api/study_practice/tests/report/solutions?test_ref=<REF>
POST /shp/api/study_practice/tests/report/rid
GET  /shp/api/study_practice/tests/report/analysis?rid=<RID>
GET  /shp/api/study_practice/tests/report/analysis/meta?id_card_no=<ID>&course_id=<COURSE>&test_id=<ID>&section_key=<KEY>
POST /shp/api/solutions
```

`report/summary` returns score/rank, and `row.ans_str` contains the student's submitted answers (`#` for blank), not the key. Do not confuse it with the answer key.

## 8. OCR rules

Use `scripts/ocr.swift` with macOS Vision:

```bash
swift scripts/ocr.swift solutions/Q*S.png > ocr.jsonl
```

Parsing:

- take the **last** `Choice (A–D)` in each OCR text;
- if there is no match, inspect the image manually;
- an OCR text can contain several `Choice` mentions when the explanation discusses options; the last one is normally the answer;
- verify a sample of answers against the question content and options;
- store the OCR text as the explanation, but clean obvious artifacts.

Example OCR result:

```json
{"file":"Q35S.png","text":"... Probability = 5/36. Choice (C)"}
```

## 9. Math fragments

TIME question HTML can contain:

```text
\(\frac{3}{35}\)
\(\dfrac{17}{28}th\)
\(\frac{2\sqrt{3} + 1}{\sqrt{3}}\)
\(0.46\overline{7}\)
```

Strip HTML first, then run `Exam_Portal/tools/math_text.py`. The expected readable output is `3/35`, `17/28th`, `(2√(3) + 1)/√(3)`, `0.467̅`. The portal's Markdown reader uses a matching JS converter for `$...$`, `\(...\)` and `\[...\]`.

Do not leave raw `\(`, `\)`, `\frac`, `\dfrac` or `\tfrac` in the bank or docs.

## 10. Images and figures

Some questions have a data-URL `<img>` inside `question`:

- English Q7/Q8: parts-of-speech table / sentence figure;
- LR Q14/Q20: number puzzle / sequence figure;
- Quant Q12: geometry figure.

Save each data URL under `Exam_Portal/assets/time/omet<ref>_qNN.png`, add an `image` field to the question, and render it in the practice/quiz/result views. If the HTML stripper removes the image without saving it, the question becomes unanswerable.

## 11. Safety and provenance

- Keep the TIME label visible on every mock and question.
- Mark the group as `TIME mock tests` and the badge as `TIME`.
- Note “third-party TIME mock; answers from TIME solutions” in the mock metadata.
- Do not call the content official SIU material.
- Do not commit captured cookies, tokens, or the raw solution images unless the user explicitly wants them for figures. Question figures are the exception; solution images are temporary OCR inputs.
- Delete `.time-scrape/` after the import unless the user wants the raw capture retained.
