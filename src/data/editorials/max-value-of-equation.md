Given points sorted by strictly increasing `x`, maximize `y_i + y_j + |x_i - x_j|` over pairs with `|x_i - x_j| <= k`. There are up to `10^5` points, so checking every pair is the trap. The sorted `x` coordinates are the constraint worth exploiting: the window condition becomes a sliding range, and the objective separates into a term for each endpoint.

## The key observation

For `i < j` we have `x_i < x_j`, so the absolute value disappears: `y_i + y_j + |x_i - x_j| = (x_j + y_j) + (y_i - x_i)`. For each point `j` we therefore only need the maximum `y_i - x_i` among earlier points `i` whose `x` is within `k` of `x_j`. That is a sliding window with a max query - a max-heap keyed by `y - x`.

## Approach

- Maintain a max-heap keyed by `y - x`, storing each entry's `x` as well.
- For each point `(x, y)` in order:
  - Pop entries whose `x` is more than `k` behind the current `x` - they can never pair with this or any later point.
  - If the heap is non-empty, its top is the best partner: update `ans` with `x + y + top key`.
  - Push `(y - x, x)` for future points.
- Return `ans`.

The reference implements the max-heap as a min-heap of `(x - y, x)`, so the top key is negated and the candidate is computed as `x + y - top`.

```text
ans = -infinity
heap = max-heap of (y - x, x)
for (x, y) in points:
    while heap non-empty and x - heap.top.x > k:
        pop heap
    if heap non-empty:
        ans = max(ans, x + y + heap.top.key)
    push (y - x, x)
return ans
```

After the pop loop, the heap top is the largest key among unexpired entries: if an expired entry had the largest key it would be at the top and popped, and expired entries with smaller keys can never beat the top. So the top maximizes `y_i - x_i` over valid `i`, and `x + y + top` is the best equation value with `j` as the right endpoint. Every valid pair `(i, j)` is examined when `j` is processed - `i` is either still in the heap or was popped because the distance exceeded `k`, in which case the pair was invalid anyway. Taking the maximum over all `j` returns the global maximum, and the guarantee that a valid pair exists means `ans` is updated at least once.

## Complexity

- **Time:** `O(n log n)` - each point is pushed once and popped at most once.
- **Space:** `O(n)` for the heap.

## Edge cases

- The first point: the heap is empty, so it is only pushed.
- All points within `k` of each other: the heap grows and never pops.
- Expired entries buried below the top stay until they surface, which is harmless.
- Negative `y` values can make the result negative, so initialize with negative infinity (the reference uses a very small sentinel).
- `k = 0`: impossible to satisfy with strictly increasing `x`, so the guarantee excludes it.
