# Coding & Decoding

> **Section:** Analytical & Logical Reasoning · **Priority:** **H (High)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
In coding–decoding, a rule transforms a word, number or phrase. Your job is to infer the rule from one or two examples and apply it. Common rules: shift letters by a fixed amount, reverse the word, swap letter positions, or replace letters with their alphabet positions.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Alphabet positions | A=1, B=2, …, Z=26. |
| Shift / Caesar | Each letter moved by a fixed number of places (wrap Z→A). |
| Reverse | The word is written backwards. |
| Position code | Letters replaced by their alphabet numbers. |
| Letter–digit code | A fixed mapping from letters to digits, inferred from multiple words. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Forward shift | Letter + k (mod 26) | CAT → DBU at k=+1 |
| Backward shift | Letter − k (mod 26) | CAT → BZS at k=−1 |
| Reverse word | Write letters backwards | CAT → TAC |
| Alphabet number | A=1…Z=26 | CAT → 3-1-20 |
| Opposite letter | A↔Z, B↔Y: position = 27 − original | CAT → XZG |

## 4. Step-by-step solving method
- Write the alphabet with positions above it.
- Compare the example letter by letter to find the shift (including direction).
- Check whether the rule is constant or alternates (+1, −1, +2…).
- For letter–digit codes, find a word with a unique shared letter to fix a digit.
- Apply the same rule to every letter — including repeated ones.

## 5. Worked examples
### Example 1 — Shift  `Easy`

**Question:** If CAT is coded as DBU, how is DOG coded?

1. Each letter moves +1: D→E, O→P, G→H.

**Answer:** EPH

### Example 2 — Reverse  `Easy`

**Question:** If CAT is coded as TAC, code DOG.

1. Reverse the letters: GOD.

**Answer:** GOD

### Example 3 — Alphabet numbers  `Moderate`

**Question:** If CAT = 3-1-20, what is DOG?

1. D=4, O=15, G=7.

**Answer:** 4-15-7

### Example 4 — Opposite letters  `Difficult`

**Question:** If CAT is coded as XZG (A↔Z, B↔Y…), code DOG.

1. D→W (27−4), O→L (27−15), G→T (27−7).

**Answer:** WLT

## 6. Common SNAP question patterns
- Fixed letter shifts (forward/backward).
- Word reversal and position swaps.
- Alphabet-number substitution.
- Opposite-letter (AZ) codes and mixed patterns.

## 7. Time-saving techniques
- Memorise A=1…Z=26 and the opposite-letter rule (n → 27−n).
- Find the shift from the first letter and verify on the rest.
- Watch for alternating shifts.

## 8. Common mistakes & traps
- Miscounting wrap-around past Z.
- Applying the rule to the first letter only.
- Mixing up 'code' and 'decode' direction.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** If RED is coded as SFE, then BLUE is coded as

- (A) CMVF
- (B) AMVD
- (C) CMVD
- (D) KFUE

<details><summary>Answer & explanation</summary>

**Answer: (A)** — Each letter +1: B→C, L→M, U→V, E→F.

*Difficulty: Easy · ~40 s*

</details>

**P2.** If 'TABLE' is coded as 'ELBAT', then 'CHAIR' is coded as

- (A) RIAHC
- (B) HCIAR
- (C) RHAIC
- (D) RAIHC

<details><summary>Answer & explanation</summary>

**Answer: (A)** — Reverse the word: RIAHC.

*Difficulty: Easy · ~35 s*

</details>

**P3.** If A=1 and CAT=3-1-20, then DOG equals

- (A) 4-15-7
- (B) 4-14-7
- (C) 4-15-8
- (D) 15-4-7

<details><summary>Answer & explanation</summary>

**Answer: (A)** — D=4, O=15, G=7.

*Difficulty: Easy · ~35 s*

</details>

**P4.** Using opposite letters (A↔Z), the code for M is

- (A) M
- (B) N
- (C) L
- (D) O

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 27 − 13 = 14 = N.

*Difficulty: Moderate · ~40 s*

</details>

**P5.** If 'CAT' is coded 'DBU' and 'DOG' is coded 'EPH', the code for 'COD' is

- (A) DPE
- (B) DQE
- (C) CPE
- (D) EPD

<details><summary>Answer & explanation</summary>

**Answer: (A)** — Each letter +1: C→D, O→P, D→E.

*Difficulty: Moderate · ~45 s*

</details>

## 11. Revision summary (30 seconds)
- Compare letter by letter to find the shift.
- Check the direction (+ or −) and wrap-around.
- Known codes: reverse, alphabet numbers, opposite letters.

---
**Next:** [Syllogisms](../05_Syllogisms/Syllogisms.md)