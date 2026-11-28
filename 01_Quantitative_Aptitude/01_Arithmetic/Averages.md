# Averages

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **H (High)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
The **average (arithmetic mean)** is $\frac{\text{sum of values}}{\text{number of values}}$. It represents a "level" that would result if all values were equalised. SNAP uses averages in group/age problems, weighted averages (mixture of groups), and average speed.
The fastest method is the **deviation method**: assume a base, sum deviations from it, and divide by the count.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Average | $\bar{x} = \Sigma x_i / n$. |
| Weighted average | $\frac{\Sigma w_i x_i}{\Sigma w_i}$ when groups have different sizes. |
| Deviation | $d_i = x_i - A$ for an assumed average $A$; true average $= A + \Sigma d_i/n$. |
| Average speed | Total distance / total time (not the mean of speeds). |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Average | $\bar{x} = \Sigma x / n \Rightarrow \Sigma x = n\bar{x}$ | All average problems |
| Deviation method | $\bar{x} = A + \frac{\Sigma(x_i-A)}{n}$ | Many large numbers |
| Weighted average | $\frac{n_1 a_1 + n_2 a_2}{n_1+n_2}$ | Combining two groups |
| Value removed | Removed = $n\bar{x}_{old} - (n-1)\bar{x}_{new}$ | Group change |
| Value added | Added = $n\bar{x}_{new} - (n-1)\bar{x}_{old}$ | Group change |
| Average speed, equal distances | $\frac{2v_1v_2}{v_1+v_2}$ (harmonic mean) | Round trip |

## 4. Step-by-step solving method
- Use $\Sigma x = n\bar{x}$ to convert averages back into sums.
- For large similar numbers, take an assumed average and sum small deviations.
- For two groups, use the weighted-average formula directly.
- When one value is removed/added, compare old and new sums.
- For equal distances, remember the harmonic mean — never the arithmetic mean.

## 5. Worked examples
### Example 1 — Basic average  `Easy`

**Question:** Find the average of 12, 18, 25, 30 and 15.

1. Sum = 100; count = 5.
2. Average = 20.

**Answer:** 20

### Example 2 — Removed value  `Moderate`

**Question:** The average of 5 numbers is 20. After removing one number the average is 18. Find the removed number.

1. Original sum = 100; new sum = 4×18 = 72.
2. Removed = 28.

**Answer:** 28

### Example 3 — Weighted average  `Moderate`

**Question:** A class of 20 students has average 70; another of 30 has average 80. Find the combined average.

1. Weighted = (20×70 + 30×80)/50 = (1400+2400)/50 = 76.

**Answer:** 76

### Example 4 — Deviation method  `Easy`

**Question:** Find the average of 102, 98, 105, 95 and 100.

1. Assume A=100; deviations = +2, −2, +5, −5, 0; sum = 0.
2. Average = 100.

**Answer:** 100

### Example 5 — Average speed  `Moderate`

**Question:** A car travels a certain distance at 60 km/h and returns at 40 km/h. Find the average speed.

1. Harmonic mean = 2×60×40/(60+40) = 48 km/h.

**Answer:** 48 km/h

## 6. Common SNAP question patterns
- Group average before/after a member leaves or joins.
- Combining two groups with different sizes (weighted average).
- Age problems (use sum of ages).
- Average speed over equal distances.
- DI questions asking for the average of a row/column.

## 7. Time-saving techniques
- Use deviation method for numbers close to a round figure.
- For removal/addition, work with sums, not averages.
- Equal-distance average speed = harmonic mean.
- Check: the average must lie between the minimum and maximum values.

## 8. Common mistakes & traps
- Averaging speeds arithmetically (wrong unless times are equal).
- Forgetting to multiply average by count to get the sum.
- Using the new count with the old average (or vice versa) in removal problems.
- Assuming the weighted average is the mean of the two group averages when sizes differ.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** The average of 7 numbers is 24. If one number 30 is removed, the new average is

- (A) 22
- (B) 23
- (C) 24
- (D) 25

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Sum 168; new sum 138; 138/6 = 23.

*Difficulty: Easy · ~50 s*

</details>

**P2.** The average of first 10 natural numbers is

- (A) 5
- (B) 5.5
- (C) 6
- (D) 10

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Sum 55; average 5.5.

*Difficulty: Easy · ~30 s*

</details>

**P3.** A man travels from A to B at 30 km/h and back at 60 km/h. His average speed for the whole journey is

- (A) 40 km/h
- (B) 45 km/h
- (C) 50 km/h
- (D) 55 km/h

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 2×30×60/90 = 40 km/h.

*Shortcut:* Harmonic mean.

*Difficulty: Moderate · ~55 s*

</details>

**P4.** The average age of 8 men is 30 years. If one man aged 23 is replaced by a man aged 31, the new average is

- (A) 30
- (B) 30.5
- (C) 31
- (D) 31.5

<details><summary>Answer & explanation</summary>

**Answer: (C)** — Increase in sum = 8; increase in average = 1 → 31.

*Difficulty: Moderate · ~60 s*

</details>

**P5.** A shopkeeper sells 10 items at average ₹120 and 20 items at average ₹150. The overall average price is

- (A) ₹135
- (B) ₹140
- (C) ₹145
- (D) ₹130

<details><summary>Answer & explanation</summary>

**Answer: (B)** — (1200+3000)/30 = 140.

*Difficulty: Moderate · ~55 s*

</details>

## 11. Revision summary (30 seconds)
- Average = sum/n; sum = n × average.
- Deviation: average = assumed base + (sum of deviations)/n.
- Weighted average = Σ(nᵢaᵢ)/Σnᵢ.
- Removal: removed = old sum − new sum; addition: added = new sum − old sum.
- Equal distances → average speed = 2v₁v₂/(v₁+v₂).

---
**Next:** [Mixtures & Alligation](Mixtures_and_Alligation.md)