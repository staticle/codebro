Same setup as the easy version: count pairs of points that can be Alice (upper-left) and Bob (lower-right) of an empty closed rectangle. The difference is scale: `n` is up to 1000 and coordinates reach 10^9 in magnitude, so there is no small grid to bucket points into, and the `O(n^3)` triple loop over pairs plus potential intruders is about 10^9 operations - too slow. The sort-and-sweep idea applies unchanged; the coordinate range never matters because only y comparisons are used.

## The key observation

Sort by x ascending, y descending. For `i < j`, point `i` is always a valid upper-left corner relative to `j` (`x_i <= x_j`, and equal x gives `y_i > y_j`). Points outside the index range `(i, j)` can never lie in the rectangle: those before `i` are left of or above it, those after `j` are right of or below it. So the emptiness check reduces to the maximum y among points strictly between `i` and `j` that is still at most `y_i`.

## Approach

For every `i`, scan `j` from `i+1` to `n-1`, maintaining `max_y`. If `max_y < y_j <= y_i`, no point between `i` and `j` has y in the closed band `[y_j, y_i]`, so `j` forms a valid pair; count it and set `max_y = y_j`. Points above `y_i` fail the upper bound and never update the maximum.

```text
sort points by (x asc, y desc)
ans = 0
for i in 0 .. n-1:
    y1 = points[i].y
    max_y = -infinity
    for j in i+1 .. n-1:
        y2 = points[j].y
        if max_y < y2 <= y1:
            max_y = y2
            ans += 1
return ans
```

Invariant: before `j` is examined, `max_y` equals the maximum y over points `p` with `i < p < j` and `y_p <= y_i`. A point `p` between `i` and `j` is inside the closed fence iff its y lies in `[y_j, y_i]`, since its x is automatically between `x_i` and `x_j`. Hence the fence is empty exactly when `max_y < y_j`, together with `y_j <= y_i` for the corner orientation. Each valid `(Alice, Bob)` assignment is counted exactly once - at its Alice index - since the roles cannot be swapped, and one pass per `i` covers all pairs with that upper-left point.

When `x_i == x_j` the fence is a vertical line; the descending-y order guarantees `y_j < y_i`, and any point on the segment between them appears between in sorted order and blocks through `max_y`.

## Complexity

- **Time:** `O(n^2)` - the sort plus roughly `n^2/2` comparisons.
- **Space:** `O(1)` extra when sorting in place; `O(n)` for a copy.

## Edge cases

- Huge coordinates: comparisons are safe; only `max_y` needs a sentinel below every possible y (for example `-infinity` or `INT64_MIN`).
- Duplicate x or y values: handled by the tie break and the closed interval test.
- Points on the border: rejected, since `y_p == y_j` or `y_p == y_i` still satisfies the blocking interval.
- All `n` points arranged so every pair is valid: the count is `n(n-1)/2`, which fits in a 32-bit int.
- Only two points: at most one candidate pair.
