# Permutations & Combinations

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **M (Medium)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
**Permutation** = arrangement where order matters; **combination** = selection where order does not matter. The central question for every problem is: "Does swapping two chosen items create a new outcome?" If yes, permute; if no, combine.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Factorial | $n! = n(n-1)\dots1$; $0! = 1$. |
| Permutation | $^nP_r = n!/(n-r)!$ — ordered arrangements. |
| Combination | $^nC_r = n!/(r!(n-r)!)$ — unordered selections. |
| Symmetry | $^nC_r = {}^nC_{n-r}$ | Useful simplification |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Permutation | $^nP_r = \frac{n!}{(n-r)!}$ | Order matters |
| Combination | $^nC_r = \frac{n!}{r!(n-r)!}$ | Order irrelevant |
| All arrangements | $n!$ | n distinct items |
| With repetition | $n^r$ | Each position has n choices |
| Grouping | Treat items as one block; multiply by internal arrangements | Together constraints |
| Gap method | Place unrestricted items first, then insert restricted ones in gaps | Never together |

## 4. Step-by-step solving method
- Ask: does order matter? Then choose P or C.
- Look for keywords: arrange, sequence, rank → permutation; select, choose, committee, team → combination.
- For 'together', tie the items into a block and arrange the block.
- For 'never together', use the gap method.
- Use $^nC_r = {}^nC_{n-r}$ to reduce large computations.

## 5. Worked examples
### Example 1 — Basic combination  `Easy`

**Question:** In how many ways can 4 students be chosen from 10?

1. $^{10}C_4 = 10!/4!6! = 210$.

**Answer:** 210

### Example 2 — Basic permutation  `Easy`

**Question:** In how many ways can 5 books be arranged on a shelf?

1. 5! = 120.

**Answer:** 120

### Example 3 — Together  `Difficult`

**Question:** In how many ways can 5 boys and 4 girls be seated in a row so that all girls sit together?

1. Treat 4 girls as one block: 6 objects → 6! = 720.
2. Girls arrange internally in 4! = 24.
3. Total = 720 × 24 = 17,280.

**Answer:** 17,280

### Example 4 — Word arrangement  `Moderate`

**Question:** How many distinct words can be formed from the letters of 'LEVEL'?

1. 5 letters with E and L each repeated twice.
2. 5!/(2!2!) = 120/4 = 30.

**Answer:** 30

### Example 5 — Committee  `Moderate`

**Question:** From 6 men and 5 women, form a committee of 5 with exactly 3 men.

1. $^6C_3 \times {}^5C_2 = 20 \times 10 = 200$.

**Answer:** 200

## 6. Common SNAP question patterns
- Simple selections and arrangements.
- Words from letters with repetitions.
- Together / never together constraints.
- Committee formation with composition constraints.

## 7. Time-saving techniques
- $^nC_r$ for selection, $^nP_r$ for arrangement.
- Divide by factorials of repeated counts for duplicate letters.
- Together → block method; never together → gap method.

## 8. Common mistakes & traps
- Confusing permutation and combination.
- Forgetting internal arrangements inside a block.
- Ignoring repeated letters.
- Using $n!$ when only r of n are used.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** In how many ways can 3 books be chosen from 8?

- (A) 24
- (B) 56
- (C) 336
- (D) 512

<details><summary>Answer & explanation</summary>

**Answer: (B)** — ^8C₃ = 56.

*Difficulty: Easy · ~40 s*

</details>

**P2.** The number of arrangements of the letters of the word 'APPLE' is

- (A) 60
- (B) 120
- (C) 30
- (D) 24

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 5!/2! = 60.

*Difficulty: Moderate · ~55 s*

</details>

**P3.** In how many ways can 6 people be seated around a circular table?

- (A) 720
- (B) 120
- (C) 360
- (D) 60

<details><summary>Answer & explanation</summary>

**Answer: (B)** — (6−1)! = 120.

*Difficulty: Moderate · ~50 s*

</details>

**P4.** A committee of 4 is to be formed from 5 men and 4 women, with at least 2 women. The number of ways is

- (A) 60
- (B) 70
- (C) 81
- (D) 90

<details><summary>Answer & explanation</summary>

**Answer: (C)** — ^4C₂×^5C₂ + ^4C₃×^5C₁ + ^4C₄ = 60+20+1 = 81.

*Difficulty: Difficult · ~90 s*

</details>

**P5.** The value of $^8C_5$ is

- (A) 56
- (B) 336
- (C) 6720
- (D) 40

<details><summary>Answer & explanation</summary>

**Answer: (A)** — ^8C₅ = ^8C₃ = 56.

*Shortcut:* Use symmetry.

*Difficulty: Easy · ~35 s*

</details>

## 11. Revision summary (30 seconds)
- Order matters → P; order irrelevant → C.
- Block method for together, gap method for apart.
- Divide by repeated factorials.
- Circular arrangement of n = (n−1)!.

---
**Next:** Return to the section index and continue with the next high-priority topic.