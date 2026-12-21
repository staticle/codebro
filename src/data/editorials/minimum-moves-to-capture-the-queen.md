A rook and a bishop against a queen on an 8x8 board; only the white pieces move and the queen stays put. The answer is always 1 or 2: if any white piece can reach the queen immediately, one move; otherwise the rook can capture in two rook moves by heading for a square that shares a line with the queen. The trap is ignoring that pieces block each other - a rook sharing a row with the queen is not attacking if the bishop stands between them.

## Approach

Check each of the four one-move attacks directly, writing the blocking condition as a sign test.

- Rook on the queen's row (`a == e`): it attacks unless the bishop is on that row (`c == a`) strictly between them, i.e. `(d-b)*(d-f) < 0`. The reference writes the negation as `c != a or (d-b)*(d-f) > 0`.
- Rook on the queen's column (`b == f`): the same test with rows: bishop on the column (`d == b`) and `(c-a)*(c-e) < 0`.
- Bishop on the same diagonal as the queen with `c-e == d-f`: attacks unless the rook is on that diagonal (`a-e == b-f`) strictly between them in row order (`(a-c)*(a-e) < 0`; the reference negates with `> 0`).
- Bishop on the other diagonal with `c-e == f-d`: the same with `a-e == f-b`.

If none holds, return 2.

```text
if a == e and (c != a or (d-b)*(d-f) > 0): return 1
if b == f and (d != b or (c-a)*(c-e) > 0): return 1
if c-e == d-f and (a-e != b-f or (a-c)*(a-e) > 0): return 1
if c-e == f-d and (a-e != f-b or (a-c)*(a-e) > 0): return 1
return 2
```

A product of two differences is positive exactly when the two values are on the same side of the blocker's coordinate - that is, when the blocker is not strictly between attacker and queen - and negative exactly when it is between. Each condition therefore says: the piece shares the needed line and no same-color piece sits in between, which is precisely "can capture now". When all four fail, two moves suffice: the rook routes through `(a, f)` or `(e, b)` and captures on the second move, and the single bishop cannot block both routes. Hence the minimum is exactly the first case that fires, or 2.

## Complexity

- **Time:** $O(1)$ - a fixed number of comparisons.
- **Space:** $O(1)$.

## Edge cases

- Bishop between rook and queen on a shared row or column: not 1.
- Bishop on the same line but beyond the queen: still 1, since the product is positive.
- Rook between bishop and queen on a diagonal: blocks the bishop.
- Rook on the same diagonal but outside the segment: does not block.
- Queen adjacent to a piece: 1.
- Coordinates are 1-indexed, but every check uses only differences and equalities, so indexing does not matter.
- All three pieces on distinct squares is guaranteed, so a difference in a product is never zero for the piece being tested.
