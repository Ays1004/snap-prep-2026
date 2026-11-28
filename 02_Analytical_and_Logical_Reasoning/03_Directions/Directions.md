# Direction Sense & Distances

> **Section:** Analytical & Logical Reasoning · **Priority:** **H (High)** · **Material type:** 🧪 Original teaching notes.

## 1. Concept — from fundamentals
Direction questions describe a path and ask for the final direction or the shortest distance from the start. Draw a **coordinate grid**: take the starting point as $(0,0)$, east as $+x$ and north as $+y$. Turns are always relative to the direction you are currently facing.

## 2. Definitions & terminology
| Term | Meaning / notation |
|---|---|
| Cardinal directions | North, South, East, West (N/S vertical; E/W horizontal). |
| Left / right turn | A 90° turn relative to your present facing direction. |
| Shortest distance | Straight-line displacement: $\sqrt{(\Delta x)^2+(\Delta y)^2}$. |
| Shadow (morning) | Sun in east → shadow points west; at noon shadow is shortest. |

## 3. Formulas & shortcuts
| Formula / result | Expression | When to use |
|---|---|---|
| Grid | Start (0,0); N=(0,+1); S=(0,−1); E=(+1,0); W=(−1,0) | All questions |
| Right turn | N→E→S→W→N | Turning |
| Left turn | N→W→S→E→N | Turning |
| Distance | $\sqrt{\Delta x^2+\Delta y^2}$ | Shortest path |
| Pythagorean triples | (3,4,5), (5,12,13), (6,8,10) | Quick distance |

## 4. Step-by-step solving method
- Draw the path segment by segment with arrows.
- Track facing direction separately from position.
- For the shortest distance, net the movements north–south and east–west before applying Pythagoras.
- In morning/evening shadow questions, fix the sun's direction first.
- Use standard triples to avoid squaring large numbers.

## 5. Worked examples
### Example 1 — Basic path  `Moderate`

**Question:** Walk 5 km north, turn right 3 km, turn right 5 km, turn left 2 km. Where are you relative to the start?

1. Start (0,0). Walk north 5 → (0,5); facing north, turn right → east, walk 3 → (3,5).
2. Facing east, turn right → south, walk 5 → (3,0).
3. Facing south, turn left → east, walk 2 → (5,0).
4. Final position: 5 km east of the start.

**Answer:** 5 km east

### Example 2 — Shortest distance  `Easy`

**Question:** Go 3 km east, then 4 km north. Find the straight-line distance from the start.

1. Net displacement (3,4).
2. Distance = $\sqrt{9+16} = 5$ km.

**Answer:** 5 km

### Example 3 — Return path  `Easy`

**Question:** A man walks 10 m north, turns left 5 m, turns left 10 m. Where is he?

1. N10 → (0,10); W5 → (−5,10); S10 → (−5,0).

**Answer:** 5 m west of the start

### Example 4 — Shadow  `Moderate`

**Question:** In the early morning, a person's shadow falls to the west. Which direction is he facing?

1. Morning sun is in the east; shadow points west.
2. If the shadow is to his left or right need more data — if the shadow is directly behind him, he faces east.

**Answer:** He faces east (if shadow is behind him)

## 6. Common SNAP question patterns
- Multi-turn path tracing with final direction/distance.
- Shortest distance using net displacement.
- Morning/evening shadow and sunset-direction questions.
- Relative position of two people after different routes.

## 7. Time-saving techniques
- Track position $(x,y)$ and facing direction in two separate columns.
- Net all N–S and E–W movements before computing distance.
- Right/left turns follow N→E→S→W / N→W→S→E.

## 8. Common mistakes & traps
- Turning left/right relative to the page instead of the current facing direction.
- Forgetting that after a 180° turn, right becomes west if facing south.
- Using total path length instead of displacement for 'shortest distance'.

## 9. Difficulty classification
| Level | What it looks like | Target |
|---|---|---|
| Easy | Direct formula substitution | < 45 s |
| Moderate | One conversion or two-step reasoning | 45–75 s |
| Difficult | Layered concept / approximation needed | 75–110 s |

## 10. Practice questions (with answers)
**P1.** A person walks 4 km north, turns right and walks 3 km. How far is he from the start?

- (A) 3 km
- (B) 4 km
- (C) 5 km
- (D) 7 km

<details><summary>Answer & explanation</summary>

**Answer: (C)** — $(4,3)$ → $\sqrt{16+9}=5$.

*Difficulty: Easy · ~40 s*

</details>

**P2.** Facing north, a right turn followed by a right turn makes you face

- (A) East
- (B) South
- (C) West
- (D) North

<details><summary>Answer & explanation</summary>

**Answer: (B)** — N→E→S.

*Difficulty: Easy · ~30 s*

</details>

**P3.** A man walks 20 m south, turns left 10 m, turns left 20 m. His final position is

- (A) 10 m east
- (B) 10 m west
- (C) 10 m north
- (D) 20 m west

<details><summary>Answer & explanation</summary>

**Answer: (A)** — S20 → (0,−20); left from south = east → (10,−20); left from east = north → (10,0).

*Difficulty: Moderate · ~60 s*

</details>

**P4.** At sunrise, the shadow of a pole points towards

- (A) East
- (B) West
- (C) North
- (D) South

<details><summary>Answer & explanation</summary>

**Answer: (B)** — Sun in east → shadow west.

*Difficulty: Easy · ~30 s*

</details>

**P5.** Two people start together. A goes 6 km east then 8 km north. B goes 8 km north then 6 km east. The distance between them is

- (A) 0 km
- (B) 2 km
- (C) 10 km
- (D) 14 km

<details><summary>Answer & explanation</summary>

**Answer: (A)** — Different order, same endpoint (6,8).

*Difficulty: Moderate · ~55 s*

</details>

## 11. Revision summary (30 seconds)
- Grid method; net displacement.
- Turn cycles N→E→S→W (right), N→W→S→E (left).
- Pythagoras for shortest distance.
- Sunrise shadow = west.

---
**Next:** [Coding & Decoding](../04_Coding_Decoding/Coding_Decoding.md)