# Set Theory & Venn Diagrams

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **L (Low)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
Set theory underlies inclusion–exclusion and the two/three-set Venn diagrams used in percentage and survey questions. For SNAP, learn the inclusion–exclusion formula and how to fill a Venn diagram from the inside out.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Set | A well-defined collection of elements. |
| Union | $A\cup B$: elements in A or B or both. |
| Intersection | $A\cap B$: elements in both. |
| Complement | $A'$: elements not in A. |
| Disjoint | Sets with no common elements. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Two-set inclusion–exclusion | $\|A\cup B\| = \|A\|+\|B\|-\|A\cap B\|$ | Survey questions |
| Three-set inclusion–exclusion | $\|A\cup B\cup C\| = \Sigma A - \Sigma (A\cap B) + \|A\cap B\cap C\|$ | Three-set questions |
| Exactly one | $\|A\|+\|B\| - 2\|A\cap B\|$ | Two sets |
| Neither | Total − \|A ∪ B\| | Complement |

## 4. Step-by-step solving method
- Draw the Venn diagram and fill the innermost intersection first.
- Work outward: exactly-two regions = pairwise intersection minus triple intersection.
- Use inclusion–exclusion for totals; use complements for 'neither'.
- Check the final sum equals the universe.

## 5. Worked examples
### Example 1 — Two sets  `Easy`

**Question:** In a class of 60, 35 study Maths, 25 study Physics and 10 study both. How many study at least one?

1. 35+25−10 = 50.

**Answer:** 50

### Example 2 — Neither  `Easy`

**Question:** In the same class, how many study neither?

1. 60 − 50 = 10.

**Answer:** 10

### Example 3 — Exactly one  `Moderate`

**Question:** In a survey of 100, 60 like tea, 45 like coffee and 25 like both. How many like exactly one?

1. Tea only = 35; coffee only = 20; total 55.
2. Or 60+45−2×25 = 55.

**Answer:** 55

### Example 4 — Three sets  `Difficult`

**Question:** In 100 people, 50 read A, 40 read B, 30 read C; 15 read A&B, 10 read B&C, 8 read A&C, 5 read all three. How many read at least one?

1. 50+40+30 − (15+10+8) + 5 = 120 − 33 + 5 = 92.

**Answer:** 92

### Example 5 — Complement  `Easy`

**Question:** If 92 read at least one, how many read none?

1. 100 − 92 = 8.

**Answer:** 8

## 6. Common SNAP question patterns
- Two-set survey questions (fail/pass, likes/dislikes).
- Three-set inclusion–exclusion.
- Venn-diagram filling with 'exactly one/two'.

## 7. Time-saving techniques
- Formula: |A∪B| = |A|+|B|−|A∩B|.
- Three sets: add singles, subtract pairs, add triple.
- Fill Venn diagrams from the centre outward.

## 8. Common mistakes & traps
- Adding all three pairwise intersections without subtracting the triple repeatedly.
- Confusing 'at least one' with 'exactly one'.
- Forgetting the universe total.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** In a group of 50, 30 like cricket and 20 like football; 5 like both. How many like at least one?

- (A) 40
- (B) 45
- (C) 50
- (D) 55

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 30+20−5 = 45.

*Difficulty: Easy · ~40 s*

</details>

**P2.** In the above group, how many like neither?

- (A) 5
- (B) 10
- (C) 15
- (D) 20

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 50 − 45 = 5.

*Difficulty: Easy · ~35 s*

</details>

**P3.** If n(A) = 40, n(B) = 30 and n(A∪B) = 60, then n(A∩B) =

- (A) 5
- (B) 10
- (C) 15
- (D) 20

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 40+30−60 = 10.

*Difficulty: Moderate · ~40 s*

</details>

**P4.** In a survey, 70% like X, 60% like Y and 20% like neither. The percentage liking both is

- (A) 30%
- (B) 40%
- (C) 50%
- (D) 10%

<details><summary>Answer & explanation</summary>

**Answer: (C)** — Like at least one = 80%; both = 70+60−80 = 50%.

*Difficulty: Difficult · ~70 s*

</details>

**P5.** For two disjoint sets A and B with n(A)=12 and n(B)=8, n(A∪B) is

- (A) 4
- (B) 12
- (C) 20
- (D) 8

<details><summary>Answer & explanation</summary>

**Answer: (C)** — Disjoint → add: 20.

*Difficulty: Easy · ~30 s*

</details>

## 11. Revision summary (30 seconds)
- Inclusion–exclusion for two and three sets.
- Fill Venn diagrams from inside out.
- Neither = universe − union.

---
**Next:** [Data Interpretation Techniques](../06_Data_Interpretation/Data_Interpretation_Techniques.md)