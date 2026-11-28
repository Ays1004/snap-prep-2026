# Profit, Loss & Discount

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **H (High)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
Profit and loss is applied percentage arithmetic. Everything depends on which price is the **base**: profit/loss percent is always calculated on **Cost Price (CP)**, while discount percent is always calculated on **Marked Price (MP)**.

The chain is: $\text{CP} \xrightarrow{\text{mark-up}} \text{MP} \xrightarrow{\text{discount}} \text{SP}$.
A mark-up of 25% means MP = 1.25 CP; a discount of 20% means SP = 0.80 MP; therefore SP = 1.25 × 0.80 × CP = CP — a classic SNAP trap question whose answer is **no profit, no loss**.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Cost Price (CP) | Price at which the article is bought. |
| Selling Price (SP) | Price at which it is sold. |
| Marked Price (MP) | Price printed on the article; list price. |
| Profit / Loss % | Always computed on CP: (SP − CP)/CP × 100. |
| Discount % | Always computed on MP: (MP − SP)/MP × 100. |
| Break-even | SP = CP; neither profit nor loss. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Profit | $SP - CP$; profit % = $(SP-CP)/CP \times 100$ | SP > CP |
| Loss | $CP - SP$; loss % = $(CP-SP)/CP \times 100$ | SP < CP |
| SP from profit% | $SP = CP(1 + p/100)$ | Direct |
| CP from SP | $CP = SP / (1 \pm p/100)$ | Reverse |
| Discount | Discount = MP − SP; discount % = discount/MP × 100 | MP given |
| Successive discounts | Net discount = $a + b - ab/100$ | Two discounts |
| Mark-up then discount | $SP = CP(1+m/100)(1-d/100)$ | Combined chain |
| Equal profit & loss % | If SP is same and +p% / −p%, net loss = $p^2/100$ % | Classic trap |

## 4. Step-by-step solving method
- Fix the base: profit/loss → CP; discount → MP.
- Convert % to a multiplier: +25% → ×1.25, −20% → ×0.80; then multiply the chain.
- When two articles are sold at the same SP with +p% and −p%, the overall result is always a loss of p²/100 %.
- Use fraction equivalents for common rates (25%=1/4, 20%=1/5, 33⅓%=1/3).
- For successive discounts use $a+b-ab/100$, not $a+b$.
- If only percentages are given, take CP = 100.

## 5. Worked examples
### Example 1 — Simple profit  `Easy`

**Question:** An article costing ₹400 is sold at 25% profit. Find the SP.

1. SP = 400 × 1.25.
2. = 500.

**Answer:** ₹500

### Example 2 — Discount chain  `Easy`

**Question:** MP ₹600, discount 20%. Find SP and discount amount.

1. Discount = 20% of 600 = 120.
2. SP = 600 − 120 = 480.

**Answer:** SP ₹480, discount ₹120

### Example 3 — Mark-up + discount  `Moderate`

**Question:** CP ₹500, marked 25% above CP, then 10% discount. Find profit %.

1. MP = 500 × 1.25 = 625.
2. SP = 625 × 0.90 = 562.5.
3. Profit = 62.5 on 500 = 12.5%.

**Answer:** 12.5% profit

### Example 4 — Same SP trap  `Difficult`

**Question:** Two articles are sold at ₹960 each; one at 20% profit, one at 20% loss. Find overall profit/loss.

1. CP₁ = 960/1.20 = 800; CP₂ = 960/0.80 = 1200.
2. Total CP = 2000, total SP = 1920.
3. Loss = 80 = 4% of 2000 (also p²/100 = 4%).

**Answer:** 4% loss (₹80)

### Example 5 — Successive discounts  `Moderate`

**Question:** Find the net discount for successive discounts of 20% and 10%.

1. Net = 20 + 10 − (20×10)/100.
2. = 30 − 2 = 28%.

**Answer:** 28%

## 6. Common SNAP question patterns
- CP → mark-up → MP → discount → SP chains.
- Finding CP given SP and profit/loss %.
- Same-SP profit/loss pairs (net loss p²/100 %).
- Successive discounts, and 'equivalent single discount' questions.
- Questions where discount % and profit % are both given and MP must be found.

## 7. Time-saving techniques
- Take CP = 100 when only percentages appear.
- Use the multiplier chain: $SP = CP \times (1+m/100) \times (1-d/100)$.
- For same SP with ±p%: remember net loss = p²/100 % instantly.
- Check plausibility: profit % can't exceed 100 unless SP > 2CP; discount % ≤ 100.
- In DI, a 'discount of 20%' reduces revenue to 80% — link it directly to percentages.

## 8. Common mistakes & traps
- Using SP as the base for profit % (always CP).
- Applying discount to CP instead of MP.
- Adding successive discounts (20%+10% ≠ 30%).
- Assuming mark-up then equal discount gives no change — 25% up and 20% down gives ×1.25×0.8 = 1.0 (yes here), but 20% up and 20% down gives 4% loss.
- Forgetting that the same-SP case always produces a loss.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** An article is sold for ₹720 at a loss of 10%. Its cost price was

- (A) ₹780
- (B) ₹800
- (C) ₹820
- (D) ₹850

<details><summary>Answer & explanation</summary>

**Answer: (B)** — CP = 720/0.90 = 800.

*Difficulty: Easy · ~45 s*

</details>

**P2.** A shopkeeper marks his goods 40% above cost and gives a discount of 25%. His profit percent is

- (A) 5%
- (B) 10%
- (C) 15%
- (D) 20%

<details><summary>Answer & explanation</summary>

**Answer: (A)** — SP = 1.40 × 0.75 = 1.05 CP → 5% profit.

*Shortcut:* Multiply multipliers.

*Difficulty: Moderate · ~60 s*

</details>

**P3.** Successive discounts of 25% and 20% are equivalent to a single discount of

- (A) 40%
- (B) 42%
- (C) 45%
- (D) 48%

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 25+20−(25×20)/100 = 45−5 = 40%.

*Difficulty: Moderate · ~50 s*

</details>

**P4.** A trader sells two goods at ₹1000 each, gaining 10% on one and losing 10% on the other. His net result is

- (A) no profit no loss
- (B) 1% loss
- (C) 1% profit
- (D) 2% loss

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Net loss = 10²/100 = 1%. Check: CP = 909.09 + 1111.11 = 2020.2; SP = 2000 → ≈1% loss.

*Shortcut:* p²/100 % loss.

*Difficulty: Difficult · ~75 s*

</details>

**P5.** If the selling price of 12 articles equals the cost price of 15 articles, the profit percent is

- (A) 20%
- (B) 25%
- (C) 30%
- (D) 33⅓%

<details><summary>Answer & explanation</summary>

**Answer: (B)** — SP/CP per article = 15/12 = 1.25 → 25% profit.

*Difficulty: Moderate · ~60 s*

</details>

## 11. Revision summary (30 seconds)
- Profit/loss % → base is **CP**; discount % → base is **MP**.
- Multiplier chain: $SP = CP(1+m/100)(1-d/100)$.
- Successive discounts: $a+b-ab/100$.
- Same SP with ±p% → net **loss** p²/100 %.
- Take CP = 100 in percentage-only problems; verify direction of answer.

---
**Next:** [Simple & Compound Interest](Simple_and_Compound_Interest.md)