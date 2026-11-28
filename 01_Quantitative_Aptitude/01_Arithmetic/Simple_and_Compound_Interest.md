# Simple & Compound Interest

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **M (Medium)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
Interest is the "rent" paid for money. Under **simple interest**, interest is always calculated on the original principal, so it grows linearly. Under **compound interest**, interest earned is added to the principal, so each period earns interest on the previous interest — exponential growth.

SNAP usually asks for amounts, the difference between SI and CI, or reverse calculations (finding the principal). Half-yearly and quarterly compounding appear occasionally, so know the rate/time adjustment.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Principal (P) | The money borrowed or invested. |
| Rate (r) | Interest per 100 per year, expressed in %. |
| Time (t / n) | Number of years (or periods). |
| Amount (A) | Principal + interest. |
| CI frequency | Compounded annually / half-yearly / quarterly: divide rate by number of periods per year and multiply periods. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Simple interest | $SI = P r t / 100$ | SI questions |
| SI amount | $A = P(1 + rt/100)$ | SI questions |
| Compound amount | $A = P(1 + r/100)^n$ | Annual compounding |
| Compound interest | $CI = P[(1+r/100)^n - 1]$ | Annual compounding |
| Half-yearly | $A = P(1 + r/200)^{2t}$ | Rate halved, periods doubled |
| Quarterly | $A = P(1 + r/400)^{4t}$ | Rate ÷4, periods ×4 |
| CI − SI for 2 years | $P r^2 / 10000$ | Classic shortcut |
| CI − SI for 3 years | $P r^2(300+r)/1000000$ | Less common |

## 4. Step-by-step solving method
- Identify P, r, t and the compounding frequency.
- For SI, plug into $Prt/100$ directly.
- For CI, write the amount multiplier $(1+r/100)^n$ first, then subtract P only if CI is asked.
- For half-yearly/quarterly, adjust **both** rate and number of periods — a very common trap.
- For CI − SI over 2 years, use $Pr^2/10000$ immediately.
- For reverse problems, divide by the multiplier: $P = A/(1+r/100)^n$.

## 5. Worked examples
### Example 1 — Simple interest  `Easy`

**Question:** Find SI on ₹5,000 at 8% for 3 years.

1. SI = 5000 × 8 × 3 / 100.
2. = 1200.

**Answer:** ₹1,200

### Example 2 — Compound amount  `Easy`

**Question:** Find the amount and CI on ₹10,000 at 10% p.a. for 2 years, compounded annually.

1. Multiplier = 1.1² = 1.21.
2. A = 12,100; CI = 2,100.

**Answer:** A = ₹12,100; CI = ₹2,100

### Example 3 — CI − SI shortcut  `Moderate`

**Question:** On ₹8,000 at 10% for 2 years, find the difference between CI and SI.

1. Difference = 8000 × 10² / 10000 = 80.
2. Check: SI = 1600; CI = 1680.

**Answer:** ₹80

### Example 4 — Half-yearly  `Moderate`

**Question:** Find the amount on ₹10,000 at 20% p.a. for 1 year, compounded half-yearly.

1. Rate per half-year = 10%, periods = 2.
2. A = 10000 × 1.1² = 12,100.

**Answer:** ₹12,100

### Example 5 — Reverse  `Moderate`

**Question:** A sum amounts to ₹12,100 in 2 years at 10% CI. Find the principal.

1. P = 12100 / 1.21 = 10,000.

**Answer:** ₹10,000

## 6. Common SNAP question patterns
- Straight SI/CI amount computation.
- CI − SI difference for 2 years (very common).
- Half-yearly/quarterly compounding.
- Population growth/depreciation, which is mathematically CI with +r / −r.
- Reverse: finding P or r from the amount.

## 7. Time-saving techniques
- Use $(1+r/100)^n$ as a multiplier; for 10% and 2 years it is 1.21 — memorise common squares/cubes.
- CI − SI (2 years) = $Pr^2/10000$; 3 years = $Pr^2(300+r)/10^6$.
- For half-yearly: use r/2 and 2n — never just halve the final CI.
- For population/depreciation, use the same multiplier with a + or − sign.
- Approximate with binomial expansion for small r and large n if options are far apart.

## 8. Common mistakes & traps
- Forgetting that CI includes interest on interest.
- Using the annual rate with the doubled number of periods in half-yearly compounding.
- Subtracting P when the question asks for the **amount** (or vice versa).
- Applying the 2-year CI−SI formula for 3 years.
- Treating depreciation as a positive growth rate.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** The simple interest on ₹6,000 at 5% for 4 years is

- (A) ₹1,000
- (B) ₹1,200
- (C) ₹1,400
- (D) ₹1,500

<details><summary>Answer & explanation</summary>

**Answer: (B)** — SI = 6000 × 5 × 4 / 100 = 1200.

*Difficulty: Easy · ~40 s*

</details>

**P2.** The difference between CI and SI on ₹5,000 at 8% for 2 years is

- (A) ₹24
- (B) ₹32
- (C) ₹40
- (D) ₹64

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 5000 × 64 / 10000 = 32.

*Shortcut:* Pr²/10000.

*Difficulty: Moderate · ~50 s*

</details>

**P3.** ₹8,000 becomes ₹9,261 in 3 years at compound interest. The rate is

- (A) 4%
- (B) 5%
- (C) 6%
- (D) 8%

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 9261/8000 = 1.157625 = 1.05³ → 5%.

*Shortcut:* Recognise 21³=9261, 20³=8000.

*Difficulty: Difficult · ~80 s*

</details>

**P4.** A sum is compounded half-yearly at 10% p.a. for 2 years. The effective rate per period and number of periods are

- (A) 10%, 2
- (B) 5%, 4
- (C) 20%, 4
- (D) 5%, 2

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Rate = 10/2 = 5% per half-year; periods = 2×2 = 4.

*Difficulty: Easy · ~40 s*

</details>

**P5.** A town's population of 20,000 decreases by 5% each year. After 2 years it is approximately

- (A) 17,000
- (B) 18,050
- (C) 18,100
- (D) 19,000

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 20000 × 0.95² = 18,050.

*Shortcut:* Use multiplier 0.95² = 0.9025.

*Difficulty: Moderate · ~60 s*

</details>

## 11. Revision summary (30 seconds)
- SI = Prt/100; Amount(SI) = P(1+rt/100).
- CI amount = P(1+r/100)ⁿ; CI = amount − P.
- Half-yearly: r/2 and 2n; quarterly: r/4 and 4n.
- CI − SI (2 yr) = Pr²/10000.
- Growth/depreciation use the same multiplier with +/− r.

---
**Next:** [Ratio & Proportion](Ratio_and_Proportion.md)