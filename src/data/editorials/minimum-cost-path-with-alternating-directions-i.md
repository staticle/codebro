We must reach `(m - 1, n - 1)` while alternating moves: odd-numbered moves go right or down, even-numbered moves go left or up, and entering cell `(i, j)` costs `(i + 1) * (j + 1)`. With `m, n` up to `10^6`, any grid traversal is impossible — there are up to `10^12` cells — so the problem must be solved by pure reasoning about what positions are even reachable.

## The key observation

Every move changes `i + j` by exactly one: forward moves add 1, backward moves subtract 1. After the first odd move you stand at Manhattan distance 1 from the origin, at `(1, 0)` or `(0, 1)`. From `(1, 0)` the only legal even move is left, since up leaves the grid; that returns you to `(0, 0)`, and symmetrically for `(0, 1)`. So the walk is pinned: after every even number of moves you are back at `(0, 0)`, and after odd moves you can only be at a distance-1 cell. No position farther from the origin is ever reachable.

## Approach

Characterize the reachable set as `{(0, 0), (1, 0), (0, 1)}` intersected with the grid, then check which shapes make the target equal to one of those. The target `(m - 1, n - 1)` equals `(0, 0)` only when `m = n = 1`, costs 1 for entering the origin, and needs no moves. It equals `(1, 0)` only for `m = 2, n = 1` and `(0, 1)` only for `m = 1, n = 2`; each costs the origin plus one entrance, `1 + (1 + 1) * (0 + 1) = 3`. Every other shape is unreachable, so the reference is exactly these three cases and `-1` otherwise.

```text
if m == 1 and n == 1: return 1
if (m, n) == (2, 1) or (m, n) == (1, 2): return 3
return -1
```

Correctness is an induction on the move count. The base is `(0, 0)`. A forward move from `(0, 0)` lands on a distance-1 cell whenever the grid has room. From a distance-1 cell the backward move that stays in bounds is precisely the one leading home; the other backward direction is out of bounds. So positions never leave the three-cell set, the target is reachable only in the three listed shapes, and the cost formula `(i + 1) * (j + 1)` gives 1 for the origin and 2 for either distance-1 cell.

## Complexity

- **Time:** `O(1)` — a fixed number of comparisons.
- **Space:** `O(1)`.

## Edge cases

- `m = n = 1`: zero moves, cost 1.
- `1 x 2` and `2 x 1`: one forward move, cost 3.
- A `2 x 2` grid: the target `(1, 1)` is unreachable because two moves force you home, so `-1`.
- Large `m, n`: never iterated; the answer is `-1` for anything at least 2 in both dimensions except the two thin strips.
- Costs use 1-based row and column indices, hence `(0, 0)` costs 1 and `(1, 0)` costs 2.