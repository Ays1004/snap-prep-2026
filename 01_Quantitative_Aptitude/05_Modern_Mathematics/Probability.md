# Probability

> **Section:** Quantitative, DI & Data Sufficiency · **Priority:** **M (Medium)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
Probability measures uncertainty on a scale from 0 (impossible) to 1 (certain): $P(E) = \frac{\text{favourable outcomes}}{\text{total outcomes}}$ when all outcomes are equally likely. SNAP questions typically involve cards, dice, balls from a bag, and complementary events.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Experiment | An action with an uncertain result. |
| Sample space | Set of all possible outcomes. |
| Event | A subset of the sample space. |
| Complement | $P(\text{not }E) = 1 - P(E)$. |
| Mutually exclusive | Two events cannot occur together. |
| Independent | Occurrence of one does not affect the other. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Classical probability | $P(E) = n(E)/n(S)$ | Equally likely outcomes |
| Complement | $P(E') = 1-P(E)$ | 'at least one' questions |
| OR (union) | $P(A\cup B)=P(A)+P(B)-P(A\cap B)$ | Either event |
| AND (intersection) | $P(A\cap B)=P(A)P(B)$ for independent events | Both events |
| Odds | Odds in favour = $P(E) : P(E')$ | Odds ↔ probability |

## 4. Step-by-step solving method
- Write the sample space size first.
- For 'at least one', use $1 - P(\text{none})$.
- For 'neither nor', use the complement of the union.
- With replacement → independent events; without replacement → probabilities change after each draw.
- For cards: 52 total; 26 red, 26 black; 4 of each rank; 13 of each suit.

## 5. Worked examples
### Example 1 — Coin  `Easy`

**Question:** A fair coin is tossed twice. Probability of at least one head?

1. Sample space: HH, HT, TH, TT (4).
2. P(at least one head) = 1 − P(TT) = 1 − 1/4 = 3/4.

**Answer:** 3/4

### Example 2 — Dice  `Moderate`

**Question:** Two dice are rolled. Probability that the sum is 7?

1. Favourable: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6.
2. Total = 36; P = 6/36 = 1/6.

**Answer:** 1/6

### Example 3 — Cards  `Moderate`

**Question:** A card is drawn from a pack. Probability it is a king or a heart?

1. P(king)=4/52, P(heart)=13/52, P(king of hearts)=1/52.
2. P = (4+13−1)/52 = 16/52 = 4/13.

**Answer:** 4/13

### Example 4 — Balls without replacement  `Moderate`

**Question:** A bag has 5 red and 3 blue balls. Two are drawn without replacement. Probability both are red?

1. P = (5/8)(4/7) = 20/56 = 5/14.

**Answer:** 5/14

### Example 5 — At least one  `Easy`

**Question:** Two coins are tossed. Probability of getting at least one tail?

1. P(no tail) = P(HH) = 1/4.
2. P = 1 − 1/4 = 3/4.

**Answer:** 3/4

## 6. Common SNAP question patterns
- Coins, dice and cards.
- Balls from a bag with/without replacement.
- 'At least one' via complement.
- Basic union and intersection.

## 7. Time-saving techniques
- Use the complement for 'at least one'.
- Subtract the intersection in the union formula.
- Without replacement: reduce both numerator and denominator for the second draw.

## 8. Common mistakes & traps
- Adding probabilities of non-mutually-exclusive events without subtracting overlap.
- Forgetting to change the denominator in without-replacement draws.
- Confusing odds with probability.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** A die is rolled. Probability of getting an even number is

- (A) 1/6
- (B) 1/3
- (C) 1/2
- (D) 2/3

<details><summary>Answer & explanation</summary>

**Answer: (C)** — 3 even of 6.

*Difficulty: Easy · ~30 s*

</details>

**P2.** From a pack of 52 cards, a card is drawn. Probability it is a spade is

- (A) 1/4
- (B) 1/13
- (C) 1/52
- (D) 1/2

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 13/52 = 1/4.

*Difficulty: Easy · ~30 s*

</details>

**P3.** A bag has 4 white and 6 black balls. Two balls are drawn together. Probability both are white?

- (A) 2/15
- (B) 1/5
- (C) 4/15
- (D) 3/10

<details><summary>Answer & explanation</summary>

**Answer: (A)** — ^4C₂/^10C₂ = 6/45 = 2/15.

*Difficulty: Moderate · ~65 s*

</details>

**P4.** Two coins are tossed. Probability of getting exactly one head is

- (A) 1/4
- (B) 1/2
- (C) 3/4
- (D) 1

<details><summary>Answer & explanation</summary>

**Answer: (B)** — HT, TH → 2/4 = 1/2.

*Difficulty: Easy · ~35 s*

</details>

**P5.** In a single throw of two dice, probability of getting a doublet is

- (A) 1/6
- (B) 1/12
- (C) 1/36
- (D) 1/9

<details><summary>Answer & explanation</summary>

**Answer: (A)** — 6 doublets of 36.

*Difficulty: Moderate · ~45 s*

</details>

## 11. Revision summary (30 seconds)
- $P(E)=n(E)/n(S)$; complement for at least one.
- Union subtracts intersection.
- Independent events multiply.
- Without replacement changes the second draw.

---
**Next:** [Data Sufficiency](Data_Sufficiency.md)