A bishop moves any distance along a diagonal of an `8 x 8` board; find the minimum number of moves from `source` to `target`, or `-1`. A BFS over the 64 squares works, but the board is tiny and the geometry gives the answer in closed form. The trap is assuming one move whenever the squares share a color, or forgetting the color check and returning `2` for unreachable targets.

## The key observation

Every bishop move changes the row and the column by the same magnitude, so `(row + column) mod 2` - the square's color - never changes. If the source and target have different parity, the target is unreachable: `-1`. If `|sr - tr| == |sc - tc|`, the two squares lie on one diagonal and one move suffices. Otherwise, if the colors match, two moves always suffice on an `8 x 8` board: the diagonals through the source and through the target intersect, and at least one intersection square is on the board, so the bishop can stop there and then continue along the other diagonal.

## Approach

- Compare the colors: `(sr + sc) % 2` against `(tr + tc) % 2`; return `-1` if they differ.
- Return `1` if the row distance equals the column distance.
- Return `2` otherwise.

```text
sr, sc = source
tr, tc = target
if (sr + sc) % 2 != (tr + tc) % 2:
    return -1
if abs(sr - tr) == abs(sc - tc):
    return 1
return 2
```

Zero moves are impossible because `source != target` is guaranteed, so the three cases `-1`, `1`, `2` are exhaustive and each is justified: the color invariant rules out reachability in the first case; a single diagonal step is exactly the condition `|dr| == |dc|`; and in the remaining same-color case the answer is at least `2` (not one move) and at most `2` (diagonal intersection), hence exactly `2`. For example, `[4,2]` to `[1,3]`: both squares have even coordinate sums (`6` and `4`), they are not on one diagonal, so `2`; `[8,1]` to `[1,8]` is the anti-diagonal, `1`; `[1,1]` to `[3,4]` has parities `2` and `7`, so `-1`.

## Complexity

- **Time:** `O(1)` - a parity test and two absolute differences.
- **Space:** `O(1)`.

## Edge cases

- Opposite-colored squares: `-1`, regardless of how close they are, e.g. `[1,1]` to `[1,2]`.
- Same square would be `0`, but the constraints exclude it.
- Same diagonal: `1`, including the long corner-to-corner diagonals.
- Same color, different diagonals: `2`, the common case.
- Board edges do not matter - the diagonal intersection argument only uses the `8 x 8` size, not the positions.
