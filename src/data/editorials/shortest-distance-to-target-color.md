You are given an array of colors `1`, `2`, `3` and queries `(i, c)`: return the distance from index `i` to the nearest occurrence of color `c`, or `-1` if that color never appears. With `n` and the query count both up to `5 * 10^4`, the naive trap - scanning outward from `i` for every query - is `O(nq)` and far too slow.

## The key observation

The nearest occurrence of a color to index `i` must be either the closest one at or to the *left* of `i`, or the closest one at or to the *right*. Those two values can be precomputed for every index and every color in two linear sweeps, so each query becomes two lookups and a `min`.

## Approach

The reference solution (Python) builds two `(n + 1) x 3` tables:

- `right[i][j]`: the smallest index `>= i` whose color is `j + 1`, filled from the back. Copy row `i + 1` into row `i`, then overwrite the entry for `colors[i]` with `i`. Row `n` starts at infinity.
- `left[i][j]`: the largest index `< i` whose color is `j + 1`, filled forward. `left[0]` starts at minus infinity; for `i` from 1 to `n`, copy row `i - 1`, then set the entry for `colors[i - 1]` to `i - 1`. So `left[i + 1]` covers indices `0..i`.

Then for a query `(i, c)`, take `d = min(i - left[i + 1][c - 1], right[i][c - 1] - i)` and report `-1` when `d > n`.

```text
right[n] = [inf, inf, inf]
for i in n-1..0:
    right[i] = right[i + 1]
    right[i][colors[i] - 1] = i

left[0] = [-inf, -inf, -inf]
for i in 1..n:
    left[i] = left[i - 1]
    left[i][colors[i - 1] - 1] = i - 1

for (i, c) in queries:
    d = min(i - left[i + 1][c - 1], right[i][c - 1] - i)
    answer.append(-1 if d > n else d)
```

A binary-search alternative keeps sorted position lists per color, but the two-sweep table gives `O(1)` per query and is what the reference implements.

Every occurrence of color `c` is either at an index `<= i` or at an index `>= i` (indices equal to `i` appear in both). The left table records the maximum such index on the left and the right table the minimum on the right, so the nearer of the two is the global nearest, and the `min` computes exactly that distance. If the color exists only on one side, the other side's sentinel makes its term huge, so the `min` still selects the real occurrence. When the color does not exist at all, both terms exceed `n` (the largest possible real distance is `n - 1`), and the query correctly returns `-1`.

## Complexity

- **Time:** `O(3n + q)` - two sweeps with a constant three colors, then constant work per query.
- **Space:** `O(3n)` for the two tables.

## Edge cases

- `i` itself has the target color - one of the tables points at `i`, giving distance `0`.
- Target color absent - both terms are sentinel-driven and the result is `-1`.
- `i = 0` or `i = n - 1` - the tables are sized `n + 1` precisely so the boundary rows are valid.
- A color that appears only before `i` - the right term is huge, so the left distance wins.
- Only three colors exist, so the per-row copy is constant work, not a loop over the alphabet.
