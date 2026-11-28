# Seating Arrangements — Linear & Circular

> **Section:** Analytical & Logical Reasoning · **Priority:** **H (High)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
Arrangement problems give a set of people and conditions ("immediately left of", "two places away", "at an end"). Solve by drawing **slots** and filling the most restrictive clue first, then eliminating. For a **circular** table, fix one person at an arbitrary position to break rotational symmetry.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Linear row | People in a line; left/right are absolute from the solver's view. |
| Circular table | Everyone faces the centre; left is clockwise for the reader (anticlockwise for the person) — fix one seat first. |
| Immediate neighbour | Directly adjacent, no one in between. |
| Gap / two away | Exactly one person between them. |
| Extreme end | First or last seat in a row. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Linear slots | Draw ___ ___ ___ ___ ___ | Always |
| Circular positions | Fix a reference person, then number seats 1…n clockwise | Circular |
| Left/right rule | For a person facing the centre, their left is clockwise from your view | Circular |
| Elimination | Convert each clue into a yes/no on the slot grid | All puzzles |

## 4. Step-by-step solving method
- Draw the slots physically — never solve in your head.
- Start with the most definite clue: an extreme end or a fixed position.
- Place a block of two/three people as a unit, then arrange internally.
- Check each clue again after filling all slots; one violation means the arrangement is wrong.
- For circular questions, fix one person — the puzzle has n equivalent rotations.

## 5. Worked examples
### Example 1 — Linear  `Easy`

**Question:** Five friends P, Q, R, S, T sit in a row. P is at an extreme end; Q is immediately to the right of P; R is in the middle; T is immediately to the left of S. Find the arrangement.

1. P at seat 1 (seat 5 would leave no room for Q).
2. Q at 2; R at 3; T and S take 4 and 5 in that order.
3. Arrangement: P Q R T S.

**Answer:** P Q R T S

### Example 2 — Circular  `Difficult`

**Question:** Six friends A–F sit around a circle facing the centre. A is opposite D; B is immediately to the right of A; C is opposite B; E is immediately to the left of A. Where is F?

1. Fix A at position 1; D (opposite A) at 4.
2. A's right is clockwise → B at 2; C opposite B → 5.
3. A's left is anticlockwise → E at 6.
4. The only empty seat is 3, so F is at position 3 — opposite E and two places to the right of A.

**Answer:** F is at position 3 (opposite E)

### Example 3 — Block  `Difficult`

**Question:** Five people: A, B, C, D, E in a row. A and B must sit together. C is at an end. How many arrangements satisfy this?

1. Treat AB as a block: 4 objects → 4! = 24.
2. AB can be AB or BA → ×2 = 48.
3. C at an end: among the 4 objects, C must be first or last → probability 2/4 = 1/2 → 24 arrangements.

**Answer:** 24

### Example 4 — Negative clue  `Moderate`

**Question:** Four friends sit in a row. A is not at either end, B is immediately right of A, C is at the left end and D at the right end. Find the arrangement.

1. C at 1 and D at 4 from the end clues.
2. A cannot be at an end, so A is at 2 or 3; B must be immediately right of A.
3. A at 2 → B at 3 works; A at 3 would put B at 4 (occupied by D).
4. Arrangement: C A B D.

**Answer:** C A B D

## 6. Common SNAP question patterns
- Linear rows with 'immediately left/right' and end constraints.
- Circular tables with opposite/neighbour clues.
- Blocks of people sitting together.
- Multiple possible arrangements — identify ambiguity rather than guessing.

## 7. Time-saving techniques
- Use a slot diagram; fix one person in circular problems.
- Anchor on the most restrictive clue (ends, fixed seats).
- Treat 'together' pairs as blocks.
- After filling, verify every clue one by one.

## 8. Common mistakes & traps
- Mixing up left/right in circular arrangements (facing centre vs away).
- Forgetting that rotations of a circular arrangement are identical.
- Placing a 'two places away' person as an immediate neighbour.
- Stopping at one valid arrangement without checking others.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** Five people sit in a row. A is at the left end and B is immediately to the right of A. C is in the middle. Who is at the right end if D is immediately left of E?

- (A) D
- (B) E
- (C) C
- (D) Cannot be determined

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Slots: A B C D E — E is at the right end.

*Difficulty: Easy · ~45 s*

</details>

**P2.** In a circle of 6 facing the centre, P is opposite Q. If P is at position 1, Q is at

- (A) 2
- (B) 3
- (C) 4
- (D) 5

<details><summary>Answer & explanation</summary>

**Answer: (C)** — Opposite in a 6-seat circle = +3 positions.

*Difficulty: Easy · ~35 s*

</details>

**P3.** Four friends sit in a row: R is to the immediate left of S, T is at an end, and U is not next to R. A valid arrangement is

- (A) T R S U
- (B) R S T U
- (C) U R S T
- (D) T U R S

<details><summary>Answer & explanation</summary>

**Answer: (A)** — T at 1, R-S at 2-3, U at 4; U is not next to R (U at 4 is next to S only).

*Difficulty: Moderate · ~70 s*

</details>

**P4.** In a linear arrangement of 7 people, the number of people between the person at position 2 and the person at position 6 is

- (A) 2
- (B) 3
- (C) 4
- (D) 5

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Positions 3,4,5 → 3 people.

*Difficulty: Easy · ~30 s*

</details>

**P5.** When 5 people sit around a circular table, two arrangements that differ only by rotation are

- (A) different
- (B) the same
- (C) mirror images
- (D) invalid

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Rotations are equivalent; fix one person to count distinct arrangements.

*Difficulty: Moderate · ~45 s*

</details>

## 11. Revision summary (30 seconds)
- Diagram first; anchor on the strongest clue.
- Circular: fix a reference person; left = clockwise when facing centre.
- Blocks for 'together' pairs.
- Verify all clues; report ambiguity honestly.

---
**Next:** [Blood Relations](../02_Blood_Relations/Blood_Relations.md)