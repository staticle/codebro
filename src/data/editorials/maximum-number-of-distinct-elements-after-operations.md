Each element may be changed once, by adding any integer from `[-k, k]`, and the score is the number of distinct values afterwards. With `n` up to `10^5` and values up to `10^9`, the space of assignments is enormous. The naive trap is to count the distinct values of the original array and assume collisions always resolve: two equal elements can indeed be separated, but three clustered elements may not all fit, so assignments have to be coordinated.

## The key observation

Element `x` can become any integer in the interval `[x-k, x+k]`. The task is to pick one integer per interval, all different, maximizing how many intervals get a pick - a maximum matching between intervals and integer points. Sorting the intervals by right endpoint and always assigning the smallest still-free point at or above the left endpoint is optimal: it leaves the most room for the intervals processed later.

## Approach

Sort `nums`, so both endpoints of the intervals are nondecreasing. Track `pre`, the largest assigned point, starting at minus infinity. For each `x`, the smallest candidate above `pre` is `max(x-k, pre+1)`; clamp it to `x+k`. If the result still exceeds `pre`, assign it, count it and update `pre`; otherwise the whole interval lies at or below `pre` and the element is skipped.

```text
sort nums
ans = 0
pre = -infinity
for x in nums:
    cur = min(x + k, max(x - k, pre + 1))
    if cur > pre:
        ans += 1
        pre = cur
return ans
```

Invariant: after each prefix, `pre` is the largest assigned point and all assigned points are distinct. Choosing the smallest feasible point is safe by exchange. Take any optimal assignment of the prefix; if it gives the current interval a point `y > cur`, replacing `y` with `cur` keeps the points distinct, because nothing has been assigned in `(pre, cur]`, and only lowers a value, which cannot hurt later intervals - their allowed points are all at or above their own left endpoints. If even `cur` exceeds `x+k`, the entire interval is `<= pre`; every later interval has a left endpoint at least as large (sorted order), so no optimal solution keeping the earlier assignments can match this element. Induction over the sorted list gives optimality.

## Complexity

- **Time:** `O(n log n)` for sorting; the sweep itself is `O(n)`.
- **Space:** `O(1)` extra beyond the sorted input.

## Edge cases

- `k = 0`: the greedy only accepts values above everything seen, so it counts the distinct values.
- `[4,4,4,4]` with `k = 1`: assigns `3, 4, 5`, then skips - answer `3`.
- A single element: always `1`.
- Very large `k`: every element can be separated, answer `n`.
- Equal elements, being adjacent after sorting, are spread over consecutive points and never assigned twice.
- `pre` starts below every value, so the first element always takes `x-k`.
