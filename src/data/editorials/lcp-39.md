Two `n × m` grids describe color patterns, and drones may be rearranged freely while a switch changes one drone's color. Return the minimum number of switches to turn `source` into `target`. The naive trap is to compare cell by cell and count mismatches: rearrangement makes positions meaningless, so a mismatch at `[i,j]` may cost nothing - the second example has the same multiset in both grids and needs 0 switches despite several positional differences.

## The key observation

Rearranging is free, so the only invariant is how many drones of each color exist. A switch converts one drone from one color to another, so it can fix one unit of surplus of some color and one unit of deficit of another color at the same time.

## Approach

Count colors in `source`, subtract colors in `target`, and sum the absolute differences, halved.

```text
cnt = empty counter
for each cell in source: cnt[cell] += 1
for each cell in target: cnt[cell] -= 1
return sum(abs(v) for v in cnt.values()) // 2
```

A positive entry means that color has more drones than needed; a negative entry means a shortage. The totals balance ($\sum cnt = 0$), so the positive mass equals the negative mass. Every surplus drone must be switched at least once - it is the wrong color in any arrangement - which gives the lower bound `sum(abs) / 2` (each switch repairs one surplus and one shortage). Matching each surplus drone to a shortage of a different color and switching it reaches the bound, so the answer is exact.

## Complexity

- **Time:** $O(nm)$ - one pass over each grid.
- **Space:** $O(d)$ for the counter, `d` distinct colors (at most $nm$).

## Edge cases

- Identical grids: `0`.
- No color in common: every drone switches, `nm`.
- Duplicates: counts, not positions, decide.
- One color missing from `target` and another extra: the surplus and deficit move together.
- Colors up to $10^4$: only equality matters, so a hash counter is fine.
- A `1 × 1` grid: `0` or `1`.
