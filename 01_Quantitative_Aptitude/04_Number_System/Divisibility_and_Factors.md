# Divisibility Rules & Counting Factors

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **H (High)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
Divisibility rules let you reject answer options quickly. Counting factors uses the prime factorisation: if $N = p^a q^b r^c$, the number of factors is $(a+1)(b+1)(c+1)$. These are frequent, high-speed SNAP questions.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Divisible by 2 | Last digit even. |
| Divisible by 3 / 9 | Sum of digits divisible by 3 / 9. |
| Divisible by 4 | Last two digits divisible by 4. |
| Divisible by 5 / 10 | Last digit 0/5 or 0. |
| Divisible by 6 | Divisible by both 2 and 3. |
| Divisible by 11 | Difference of alternating digit sums divisible by 11. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Number of factors | $N=p^aq^b \Rightarrow (a+1)(b+1)$ | Count divisors |
| Sum of factors | $\frac{p^{a+1}-1}{p-1}\cdot\frac{q^{b+1}-1}{q-1}$ | Sum divisors |
| Odd factors | Ignore the power of 2 | Count odd divisors |
| Perfect square | All prime exponents even | Identify squares |
| Factor pairs | Number of unordered pairs = (number of factors + 1)/2 for squares, else /2 | Pair questions |

## 4. Step-by-step solving method
- Prime-factorise first — almost every factor question depends on it.
- Apply divisibility rules to eliminate options before full computation.
- For odd factors, drop the power of 2 from the factorisation.
- A perfect square has odd exponents; a perfect cube has exponents divisible by 3.
- For sum of factors, use the geometric-series formula per prime.

## 5. Worked examples
### Example 1 — Counting factors  `Moderate`

**Question:** How many factors does 360 have?

1. $360 = 2^3\cdot3^2\cdot5^1$.
2. Count = (3+1)(2+1)(1+1) = 24.

**Answer:** 24

### Example 2 — Divisibility by 11  `Easy`

**Question:** Is 9,181 divisible by 11?

1. Alternating sum: (9+8) − (1+1) = 17 − 2 = 15; not a multiple of 11.
2. Check: 9181/11 = 834.6 → not divisible.

**Answer:** No

### Example 3 — Odd factors  `Moderate`

**Question:** How many odd factors does 360 have?

1. Odd part = $3^2\cdot5$ → (2+1)(1+1) = 6.

**Answer:** 6

### Example 4 — Sum of factors  `Difficult`

**Question:** Find the sum of all factors of 24.

1. $24 = 2^3\cdot3$ → (1+2+4+8)(1+3) = 15×4 = 60.

**Answer:** 60

### Example 5 — Perfect square  `Moderate`

**Question:** Is 2,744 a perfect square?

1. $2744 = 2^3\cdot7^3$ — exponents are not even.
2. It is $14^3$, a perfect cube.

**Answer:** No (it is a perfect cube)

## 6. Common SNAP question patterns
- Counting factors from prime exponents.
- Divisibility tests (3, 4, 9, 11).
- Odd/even factor counts.
- Identifying perfect squares/cubes.
- Sum of factors.

## 7. Time-saving techniques
- $(a+1)(b+1)$ counts factors — not $ab$.
- For odd factors, ignore the 2-power entirely.
- Divisibility by 11 uses the **difference** of alternating sums.
- A number with an odd number of factors must be a perfect square.

## 8. Common mistakes & traps
- Using exponent products instead of (exponent+1) products.
- Treating 1 as a prime factor.
- Forgetting that divisibility by 6 needs both 2 and 3.
- Assuming every odd number has only odd factors (wrong: 15 = 3×5 but 45 = 3²×5).

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** The number of factors of 48 is

- (A) 8
- (B) 10
- (C) 12
- (D) 14

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 48 = 2⁴×3 → 5×2 = 10.

*Difficulty: Moderate · ~50 s*

</details>

**P2.** Which number is divisible by 9?

- (A) 12345
- (B) 23456
- (C) 34569
- (D) 45678

<details><summary>Answer & explanation</summary>

**Answer: (C)** — Digit sum 3+4+5+6+9 = 27, divisible by 9.

*Difficulty: Easy · ~45 s*

</details>

**P3.** The number of odd factors of 180 is

- (A) 6
- (B) 8
- (C) 9
- (D) 12

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 180 = 2²×3²×5; odd part 3²×5 → (2+1)(1+1) = 6.

*Difficulty: Moderate · ~60 s*

</details>

**P4.** The smallest number by which 288 must be multiplied to make it a perfect square is

- (A) 2
- (B) 3
- (C) 6
- (D) 8

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 288 = 2⁵×3²; need one more 2.

*Difficulty: Moderate · ~65 s*

</details>

**P5.** The sum of all factors of 16 is

- (A) 30
- (B) 31
- (C) 32
- (D) 33

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 1+2+4+8+16 = 31.

*Difficulty: Easy · ~40 s*

</details>

## 11. Revision summary (30 seconds)
- Count factors: exponent+1 and multiply.
- Divisibility tests save time.
- Odd factors drop the 2-power.
- Perfect square ⇒ all exponents even.

---
**Next:** [LCM, HCF & Remainders](LCM_HCF_and_Remainders.md)