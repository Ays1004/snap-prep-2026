# Clocks & Calendars

> **Section:** Analytical & Logical Reasoning · **Priority:** **M (Medium)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
Clock questions use the relative speeds of the hour and minute hands; calendar questions use "odd days" (remainder of days modulo 7). Both are formula-driven and worth learning for quick marks.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Minute hand | Moves 6° per minute (360° in 60 min). |
| Hour hand | Moves 0.5° per minute (30° per hour). |
| Relative speed | Minute hand gains 5.5° per minute on the hour hand. |
| Odd days | Number of days modulo 7 (0 = Sunday-like). |
| Leap year | Divisible by 4, except centuries not divisible by 400. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Angle between hands | $\|30H - 5.5M\|$ degrees; take the smaller of $\theta$ and $360-\theta$ | Any time H:M |
| Coincide | Minute hand gains 360° → every $720/11$ min ≈ 65⅚ min | When hands meet |
| Right angle | 22 times in 12 hours | Counting |
| Ordinary year | 365 days = 1 odd day | Calendar |
| Leap year | 366 days = 2 odd days | Calendar |
| Century odd days | 100 yr = 5; 200 yr = 3; 300 yr = 1; 400 yr = 0 | Long spans |

## 4. Step-by-step solving method
- Use $|30H-5.5M|$ directly; reduce to the smaller angle.
- For a wrong clock, use the ratio of correct time to shown time.
- For calendars, count odd days between the reference and target dates.
- Remember century rules: 2000 was a leap year; 1900 was not.
- For 'which day after n days', use n mod 7.

## 5. Worked examples
### Example 1 — Angle  `Easy`

**Question:** Find the angle between the hands at 3:30.

1. $|30\times3 - 5.5\times30| = |90-165| = 75°$.

**Answer:** 75°

### Example 2 — Angle at whole hour  `Easy`

**Question:** Find the angle at 4:00.

1. $|30\times4 - 0| = 120°$.

**Answer:** 120°

### Example 3 — Day of week  `Moderate`

**Question:** If 1 January 2025 was a Wednesday, what day was 26 January 2025?

1. 25 days later; 25 mod 7 = 4.
2. Wednesday + 4 = Sunday.

**Answer:** Sunday

### Example 4 — Wrong clock  `Difficult`

**Question:** A clock gains 5 minutes for every hour of real time. It was set right at 8 a.m. and now shows 3:00 p.m. What is the true time?

1. In t real hours the clock advances t + 5t/60 = 13t/12 hours.
2. It has advanced 7 hours shown → 13t/12 = 7 → t = 84/13 ≈ 6 h 27.7 min.
3. True time ≈ 8 a.m. + 6 h 28 min ≈ 2:28 p.m.

**Answer:** ≈ 2:28 p.m.

### Example 5 — Leap year  `Moderate`

**Question:** How many leap years are there between 2000 and 2024 inclusive?

1. 2000, 2004, …, 2024 → (2024−2000)/4 + 1 = 7.

**Answer:** 7

## 6. Common SNAP question patterns
- Angle between hands at a given time.
- Coincidence / right-angle counting.
- Finding the day of the week from an anchor date.
- Odd days and leap-year counting.
- Fast/slow clock proportional problems.

## 7. Time-saving techniques
- Memorise 6°/min and 0.5°/min; use $|30H-5.5M|$.
- Odd days: ordinary 1, leap 2; 400-year cycle = 0.
- For day-of-week, use differences modulo 7.

## 8. Common mistakes & traps
- Taking the reflex angle instead of the smaller angle.
- Forgetting the hour hand's extra movement when minutes are non-zero.
- Applying the century leap rule incorrectly (1900 was not leap).

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** The angle between the hands at 2:00 is

- (A) 30°
- (B) 60°
- (C) 90°
- (D) 120°

<details><summary>Answer & explanation</summary>

**Answer: (B)** — $30×2 = 60°$.

*Difficulty: Easy · ~30 s*

</details>

**P2.** At what time between 2 and 3 o'clock do the hands coincide?

- (A) 2:10
- (B) 2:10 10/11 min
- (C) 2:12
- (D) 2:15

<details><summary>Answer & explanation</summary>

**Answer: (B)** — At 2:00 the gap is 60°; gain 5.5°/min → 60/5.5 = 120/11 = 10 10/11 min.

*Difficulty: Moderate · ~80 s*

</details>

**P3.** If today is Monday, what day will it be 45 days later?

- (A) Wednesday
- (B) Thursday
- (C) Friday
- (D) Saturday

<details><summary>Answer & explanation</summary>

**Answer: (B)** — 45 mod 7 = 3 → Thursday.

*Difficulty: Easy · ~35 s*

</details>

**P4.** Which of the following is a leap year?

- (A) 1900
- (B) 2000
- (C) 2100
- (D) 2200

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Centuries divisible by 400 are leap.

*Difficulty: Easy · ~30 s*

</details>

**P5.** How many odd days does a leap year have?

- (A) 0
- (B) 1
- (C) 2
- (D) 3

<details><summary>Answer & explanation</summary>

**Answer: (C)** — 366 mod 7 = 2.

*Difficulty: Easy · ~30 s*

</details>

## 11. Revision summary (30 seconds)
- Angle: $|30H-5.5M|$, take smaller.
- Minute hand gains 5.5°/min.
- Odd days: year 1, leap 2; day = anchor + (days mod 7).
- Century leap rule.

---
**Next:** [Visual & Spatial Reasoning](../08_Visual_and_Spatial_Reasoning/Visual_and_Spatial_Reasoning.md)