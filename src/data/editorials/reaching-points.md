Starting from the point `(sx, sy)`, a move replaces `(x, y)` by either `(x, x + y)` or `(x + y, y)`, and the question is whether `(tx, ty)` is reachable. All coordinates are at most $10^9$, so the forward reachable set is enormous: the number of points doubles with every move and the coordinates grow just as fast. Enumerating forward states is the naive trap, and so is a greedy forward choice - both coordinates only increase, so a wrong move can never be undone.

The key observation is that the reverse move is forced. A forward move adds one coordinate to the other, so the coordinate that just changed is strictly larger than the other one. Hence whenever `tx != ty`, the larger coordinate must have been produced by the last move: if `tx > ty` the predecessor is exactly `(tx - ty, ty)`, and if `ty > tx` it is `(tx, ty - tx)`. The reverse path is a single chain, not a search.

Subtracting one at a time is still $O(tx + ty)$ steps, up to $2 \cdot 10^9$, so the reference solution subtracts in bulk with a modulo, exactly like Euclid's algorithm.

## Approach

- While both coordinates are still above their starting values and `tx != ty`, replace the larger coordinate by itself modulo the smaller one.
- If the result is exactly `(sx, sy)`, return true.
- If only `tx == sx`, then x never moved beyond its start: return true iff `ty > sy` and `ty - sy` is a multiple of `sx`.
- Symmetrically, if only `ty == sy`, return true iff `tx > sx` and `tx - sx` is a multiple of `ty`.
- Otherwise return false.

```text
while tx > sx and ty > sy and tx != ty:
    if tx > ty: tx = tx mod ty
    else:       ty = ty mod tx

if tx == sx and ty == sy: return true
if tx == sx: return ty > sy and (ty - sy) mod tx == 0
if ty == sy: return tx > sx and (tx - sx) mod ty == 0
return false
```

The loop condition matters: it stops as soon as one coordinate reaches its start, so the final checks see exactly the situation where only one coordinate can still be reduced. The `tx != ty` guard handles equal coordinates: a move always makes the moved coordinate strictly larger, so equal coordinates are only reachable if the start already equals the target.

Each modulo step is the unique inverse of a sequence of forward moves, so it preserves reachability exactly: `(tx, ty)` is reachable iff `(tx mod ty, ty)` is, as long as both coordinates stay above the starts. Once a coordinate equals its start, the only remaining forward move adds that fixed coordinate to the other, which is why divisibility is the exact test. Together these cases decide every target, and the algorithm returns true exactly for reachable points.

## Complexity

- **Time:** $O(\log \max(tx, ty))$ - each modulo at least halves the reduced coordinate, the same bound as Euclid's algorithm.
- **Space:** $O(1)$ - four integers.

## Edge cases

- `(sx, sy) == (tx, ty)`: reachable with zero moves.
- Target smaller than the start in either coordinate: impossible, since coordinates never decrease.
- `tx == ty` but different from the start: impossible.
- One coordinate equal to its start: the other must be reachable by repeated additions, hence the divisibility check.
- Very large coordinates: the modulo version runs in logarithmic time, a subtraction loop would not.
