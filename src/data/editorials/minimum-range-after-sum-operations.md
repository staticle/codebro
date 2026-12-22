We have three integers and one move: replace one of them with the sum of the other two, any number of times. Return the smallest possible range (max minus min). The values are small, so a brute-force search is the naive reflex, but the state space grows without bound under repeated sums; the answer has a closed form.

## The key observation

Sort the numbers as `x <= y <= z`. From a sorted triple, the three possible moves give sorted triples `(x, y, x+y)`, `(x, z, x+z)` and `(y, z, y+z)`, with ranges `y`, `z` and `z` respectively. Define `f = min(range, middle element) = min(z - x, y)`. For each move the new `f` is `y` or `z`, never smaller than the old `f`. Since the range is always at least `f`, the initial `f` is a lower bound on every reachable range - and both terms of it are reachable: doing nothing gives `z - x`, and replacing `z` by `x + y` gives range `y`.

## Approach

Sort the three values and return `min(largest - smallest, middle)`.

```text
sort (a, b, c) ascending as x <= y <= z
return min(z - x, y)
```

The invariant is that `f = min(range, middle)` never decreases: replacing the largest yields `(x, y, x+y)` with `f = y`, replacing the middle yields `(x, z, x+z)` with `f = z`, and replacing the smallest yields `(y, z, y+z)` with `f = z`. Each of those is at least `min(z - x, y)`, and the range is always at least `f`, so no sequence of moves can produce a range below the initial `f`. The two candidate values are both achievable in at most one move, so the minimum is exact. Repeated moves cannot help beyond the first useful one, because `f` is already at its floor.

## Complexity

- **Time:** `O(1)` - a sort of three elements.
- **Space:** `O(1)`.

## Edge cases

- All equal, e.g. `(3, 3, 3)`: `min(0, 3) = 0`.
- Two equal, e.g. `(1, 1, 9)`: `min(8, 1) = 1` by replacing `9` with `2`.
- `(9, 2, 5)`: sorted `2, 5, 9`, answer `min(7, 5) = 5`.
- `(5, 7, 6)`: sorted `5, 6, 7`, answer `min(2, 6) = 2`.
- `(1, 2, 3)`: answer `2`; replacing `3` by `1 + 2` changes nothing, other moves make the range larger.
- Zero operations is allowed, which is what makes the `z - x` candidate valid.
