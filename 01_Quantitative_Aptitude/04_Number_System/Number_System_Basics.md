# Number System — Basics & Unit Digits

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **H (High)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
SNAP number-system questions test divisibility, factors, remainders and unit digits. The core idea is that every integer can be written in prime-factor form, and that powers of digits repeat in short cycles. Mastering these two facts solves most questions in under a minute.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Natural / whole / integer | N = 1,2,3…; W includes 0; integers include negatives. |
| Prime / composite | Prime has exactly two factors; composite has more. |
| Factor | A number that divides another exactly. |
| Unit digit | The last digit of a number; equals the number mod 10. |
| Cyclicity | Unit digits of powers repeat with a period (1, 2 or 4). |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Even/odd | Even = 2k; odd = 2k+1. | Parity questions |
| Prime check | Test divisibility by primes ≤ √n | Is n prime? |
| Unit digit cycles | 0,1,5,6 → period 1; 4,9 → period 2; 2,3,7,8 → period 4 | Last digit of $a^n$ |
| Last two digits | Work modulo 100 | Rare |
| Sum of first n naturals | $n(n+1)/2$ | Counting |
| Sum of first n odds | $n^2$ | Shortcut |

## 4. Step-by-step solving method
- Prime-factorise when asked about factors, LCM/HCF or divisibility.
- For unit digits, find the cycle of the base's last digit and use $n \bmod 4$.
- Remember: a number mod 10 = its unit digit; a number mod 9 = sum of its digits mod 9.
- For 'how many numbers between a and b divisible by k', use floor division.
- Check small primes first (2, 3, 5, 7, 11) before declaring a number prime.

## 5. Worked examples
### Example 1 — Prime factors  `Easy`

**Question:** Express 360 in prime factor form.

1. 360 = 36 × 10 = $2^2\cdot3^2\cdot2\cdot5 = 2^3\cdot3^2\cdot5$.

**Answer:** $2^3 \times 3^2 \times 5$

### Example 2 — Unit digit  `Moderate`

**Question:** Find the unit digit of $7^{105}$.

1. Cycle of 7: 7, 9, 3, 1 (period 4).
2. 105 mod 4 = 1 → first in cycle.

**Answer:** 7

### Example 3 — Unit digit  `Moderate`

**Question:** Find the unit digit of $2^{50} \times 3^{20}$.

1. $2^{50}$: 50 mod 4 = 2 → 4; $3^{20}$: 20 mod 4 = 0 → 1.
2. Product unit digit = 4 × 1 = 4.

**Answer:** 4

### Example 4 — Counting  `Easy`

**Question:** How many numbers from 1 to 200 are divisible by 7?

1. floor(200/7) = 28.

**Answer:** 28

### Example 5 — Divisibility  `Moderate`

**Question:** Is 1,001 divisible by 7, 11 and 13?

1. 1001 = 7 × 143 = 7 × 11 × 13.

**Answer:** Yes — 1001 = 7 × 11 × 13

## 6. Common SNAP question patterns
- Unit digit of large powers.
- Prime factorisation and factor counts.
- Counting multiples in a range.
- Divisibility by small primes.
- Odd/even and parity reasoning.

## 7. Time-saving techniques
- Use cycles for unit digits: 2,3,7,8 → period 4; 4,9 → period 2.
- 1001 = 7×11×13 — a useful fact to memorise.
- For counting multiples: floor(b/k) − floor((a−1)/k).

## 8. Common mistakes & traps
- Assuming the cycle starts at exponent 1 for remainder 0 (period-4 cycle: remainder 0 → 4th value).
- Forgetting 1 is neither prime nor composite.
- Treating all odd numbers as prime.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** The unit digit of $4^{2019}$ is

- (A) 2
- (B) 4
- (C) 6
- (D) 8

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Cycle of 4: 4, 6 (period 2); odd exponent → 4.

*Difficulty: Easy · ~35 s*

</details>

**P2.** How many factors does 72 have?

- (A) 10
- (B) 12
- (C) 14
- (D) 16

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 72 = 2³×3² → (4)(3) = 12.

*Difficulty: Moderate · ~50 s*

</details>

**P3.** The smallest prime number greater than 90 is

- (A) 91
- (B) 93
- (C) 97
- (D) 99

<details><summary>Answer & explanation</summary>

**Answer: (C)** — 91 = 7×13, 93 = 3×31, 97 is prime.

*Difficulty: Easy · ~45 s*

</details>

**P4.** The unit digit of $3^{99}$ is

- (A) 1
- (B) 3
- (C) 7
- (D) 9

<details><summary>Answer & explanation</summary>

**Answer: (C)** — Cycle 3,9,7,1; 99 mod 4 = 3 → 7.

*Difficulty: Moderate · ~45 s*

</details>

**P5.** Which of the following is divisible by 11?

- (A) 1331
- (B) 1234
- (C) 4321
- (D) 5678

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 1331 = 11³; alternating sum (1−3+3−1) = 0.

*Difficulty: Moderate · ~55 s*

</details>

## 11. Revision summary (30 seconds)
- Prime-factorise to unlock factors/LCM/HCF.
- Unit-digit cycles: 4 and 9 period 2; 2,3,7,8 period 4.
- Mod 10 for last digit, mod 9 for digit-sum.
- Count multiples with floor division.

---
**Next:** [Divisibility & Factors](Divisibility_and_Factors.md)