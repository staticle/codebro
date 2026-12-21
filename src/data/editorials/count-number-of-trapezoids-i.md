Given up to `10^5` pairwise distinct points, count the horizontal trapezoids formed by choosing four of them: a convex quadrilateral with at least one pair of sides parallel to the x-axis. Enumerating all quadruples is `C(10^5, 4)`, astronomically out of reach, and even enumerating point pairs and cross-combining rows naively is `O(rows^2)` on top of the pair count. The counting must collapse rows into single numbers and combine them with a running prefix.

## The key observation

A horizontal trapezoid is exactly two point pairs lying on two distinct horizontal rows. Within one row, pairs are collinear and form no quadrilateral; across two rows, any two pairs give four distinct points whose two horizontal sides lie on distinct parallel lines. So the answer is `Σ_row (pairs in this row) × (pairs in all earlier rows)`, and a running prefix turns the double loop over rows into one pass.

## Approach

- Hash-count the points per y-coordinate.
- For each row with `v` points, compute `t = v(v-1)/2` pairs.
- Add `s * t` to the answer, where `s` is the accumulated pairs of previously processed rows, then fold `t` into `s`.
- Work modulo `10^9 + 7`.

```text
cnt = map of y-coordinate -> number of points
ans = 0
s = 0
for v in cnt.values():
    t = v * (v - 1) / 2
    ans = (ans + s * t) mod (10^9 + 7)
    s = s + t
return ans
```

The invariant is that when a row is processed, `s` equals the total number of horizontal pairs on strictly earlier rows. Each of the row's `t` pairs pairs up with each of those `s` pairs to form exactly one trapezoid: distinct rows guarantee four distinct points and two distinct parallel sides, and no pair is reused because the current row's pairs are added to `s` only after the multiplication. Every trapezoid is counted exactly once — at the later of its two rows — so there is no double counting and nothing is missed. On the arithmetic: `s + t` is bounded by the total pair count `C(10^5, 2) ≈ 5·10^9`, so `s * t` peaks near `6.3·10^18`, which fits a signed 64-bit integer (the C++ and Java references use `long long`) but exceeds the `2^53` exact-integer range of doubles; that is why the TypeScript reference multiplies with `BigInt` before reducing mod `10^9 + 7`, and Python's bignums need no help.

## Complexity

- **Time:** `O(n)` — one hashing pass plus one pass over the row counts.
- **Space:** `O(n)` for the row-count map.

## Edge cases

- A row with fewer than two points contributes `t = 0` and changes nothing.
- All points on distinct rows: every `t = 1`, and the answer is the number of row pairs.
- One enormous row plus a few points: that row's `t` dominates both `s * t` and the final `s`.
- Points sharing an x-coordinate on different rows: irrelevant, only y-coordinates define rows.
- The answer must be reduced modulo `10^9 + 7`; unreduced counts reach `~10^19` conceptually before the prefix trick bounds them.