Three stones sit at distinct positions on a line. A move takes an endpoint stone and places it on any unoccupied position strictly between the other two. The game ends when the stones are consecutive, and we must return the minimum and maximum number of moves possible. With positions bounded by 100, a BFS over states would work, but the reference derives a closed form - and the minimum is exactly where a careless greedy guess goes wrong.

## Approach

Sort the positions as `x < y < z`. If `z - x == 2`, the stones are already consecutive, so both answers are $0$. Otherwise:

The maximum is `z - x - 2`. Each move can shrink the span `z - x` by at least one (the moved endpoint lands strictly inside), and the game ends at span 2, so no more than `z - x - 2` moves are possible. It is also achievable: always move an endpoint one step inward, which is legal because at most one interior position is occupied.

The minimum is $1$ if one of the gaps is at most 2 (`y - x < 3` or `z - y < 3`), and $2$ otherwise. With a gap of 1 or 2 there is at most one free position between two stones, and the third stone can jump into it, making all three consecutive in one move. If both gaps are at least 3, no single move can finish: moving `z` leaves `x` and `y` with a gap of at least 3, and moving `x` leaves `y` and `z` with a gap of at least 3. Two moves always suffice.

```text
x = min(a, b, c); z = max(a, b, c); y = a + b + c - x - z
if z - x == 2:
    return [0, 0]
mi = 1 if (y - x < 3 or z - y < 3) else 2
mx = z - x - 2
return [mi, mx]
```

The formulas are justified by the span argument for the maximum and by the gap analysis for the minimum, covering every configuration: already consecutive, one small gap, or two large gaps.

## Complexity

- **Time:** $O(1)$ - a few comparisons on three numbers.
- **Space:** $O(1)$.

## Edge cases

- Already consecutive (`1, 2, 3`): `[0, 0]`.
- One gap of exactly 1 (`1, 2, 5`): one move suffices, maximum is 2.
- One gap of exactly 2 (`1, 3, 5`): the single free position is filled in one move.
- Input not sorted (`4, 3, 2`): the `min`/`max` recovery sorts it implicitly.
- Both gaps large (`1, 50, 100`): minimum 2, maximum 97.
