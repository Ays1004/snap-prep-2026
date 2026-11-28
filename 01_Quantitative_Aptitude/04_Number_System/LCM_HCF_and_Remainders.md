# LCM, HCF & Remainders

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **H (High)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
HCF (GCD) is the largest number dividing two or more numbers; LCM is the smallest number divisible by all of them. The product relation $a \\times b = \\text{HCF} \\times \\text{LCM}$ holds for two numbers. Remainder questions are solved by writing numbers in the form $n = dq + r$.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| HCF / GCD | Largest common divisor. |
| LCM | Smallest common multiple. |
| Coprime | HCF = 1. |
| Remainder | $n = dq + r$, $0 \le r < d$. |
| Congruence | $n \equiv r \pmod d$ means n leaves remainder r on division by d. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Product relation | $a b = \text{HCF}(a,b)\cdot\text{LCM}(a,b)$ | Two numbers |
| Prime-factor method | HCF = product of minimum powers; LCM = product of maximum powers | Reliable method |
| Same remainder r | Number = LCM(dᵢ) × k + r | Classic pattern |
| Different remainder | Find n with n ≡ rᵢ (mod dᵢ) by listing | Chinese-remainder style |
| HCF of fractions | HCF(numbers)/LCM(denominators) | Rare |

## 4. Step-by-step solving method
- Prime-factorise and take min powers for HCF, max powers for LCM.
- For 'same remainder in each case', the answer is LCM + remainder.
- For different remainders, start from the largest modulus and list values until one fits.
- For 'greatest number dividing a, b, c leaving remainders r₁, r₂, r₃', find HCF(a−r₁, b−r₂, c−r₃).
- Use $ab = \text{HCF}\times\text{LCM}$ to find one when the other is known.

## 5. Worked examples
### Example 1 — LCM/HCF  `Easy`

**Question:** Find HCF and LCM of 12, 18 and 24.

1. $12=2^2\cdot3$, $18=2\cdot3^2$, $24=2^3\cdot3$.
2. HCF = 2×3 = 6; LCM = $2^3\cdot3^2 = 72$.

**Answer:** HCF 6, LCM 72

### Example 2 — Product relation  `Moderate`

**Question:** HCF of two numbers is 12 and LCM is 180. If one number is 36, find the other.

1. Other = 12×180/36 = 60.

**Answer:** 60

### Example 3 — Same remainder  `Moderate`

**Question:** Find the smallest number which leaves remainder 4 when divided by 12, 18 and 24.

1. LCM(12,18,24) = 72.
2. Number = 72 + 4 = 76.

**Answer:** 76

### Example 4 — Different remainders  `Difficult`

**Question:** Find the smallest number leaving remainder 2 when divided by 5 and 3 when divided by 7.

1. Numbers ≡2 mod 5: 2, 7, 12, 17, 22…
2. 17 mod 7 = 3 → 17.

**Answer:** 17

### Example 5 — Greatest divisor  `Moderate`

**Question:** Find the greatest number that divides 42, 70 and 98 leaving the same remainder.

1. Differences: 28, 56, 28 (or subtract a fixed remainder).
2. HCF(28,56,28) = 28.

**Answer:** 28

## 6. Common SNAP question patterns
- LCM/HCF from prime factorisations.
- Same-remainder and different-remainder problems.
- 'Greatest number dividing with remainders'.
- Word problems on bells ringing together / traffic lights (LCM).

## 7. Time-saving techniques
- LCM = max powers; HCF = min powers.
- Same remainder → LCM + r.
- Different remainder → list from the largest divisor.

## 8. Common mistakes & traps
- Using max powers for HCF or min for LCM.
- Forgetting to add the remainder after finding the LCM.
- Assuming the product relation works for three numbers (it does not).

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** The LCM of 15, 20 and 25 is

- (A) 100
- (B) 200
- (C) 300
- (D) 400

<details><summary>Answer & explanation</summary>

**Answer: (C)** — LCM = $2^2\cdot3\cdot5^2 = 300$.

*Difficulty: Easy · ~45 s*

</details>

**P2.** If HCF = 6 and LCM = 72 for two numbers, and one is 18, the other is

- (A) 12
- (B) 24
- (C) 36
- (D) 48

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 6×72/18 = 24.

*Difficulty: Moderate · ~50 s*

</details>

**P3.** The least number which when divided by 6, 9 and 12 leaves remainder 2 in each case is

- (A) 34
- (B) 36
- (C) 38
- (D) 40

<details><summary>Answer & explanation</summary>

**Answer: (C)** — LCM = 36; +2 = 38.

*Difficulty: Moderate · ~55 s*

</details>

**P4.** The greatest number that divides 37, 61 and 85 leaving the same remainder is

- (A) 12
- (B) 24
- (C) 6
- (D) 8

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Differences 24, 24, 48 → HCF = 24.

*Difficulty: Difficult · ~70 s*

</details>

**P5.** Three bells ring at intervals of 12, 15 and 20 minutes. They ring together at 8 a.m. Next together at

- (A) 9 a.m.
- (B) 9:30 a.m.
- (C) 10 a.m.
- (D) 10:30 a.m.

<details><summary>Answer & explanation</summary>

**Answer: (A)** — LCM(12,15,20) = 60 minutes → 9 a.m.

*Difficulty: Moderate · ~60 s*

</details>

## 11. Revision summary (30 seconds)
- HCF: min powers; LCM: max powers.
- Two-number product relation.
- Same remainder: LCM + r.
- Greatest divisor with remainders: HCF of differences.

---
**Next:** [Geometry Basics](../03_Geometry_and_Mensuration/Geometry_Basics.md)