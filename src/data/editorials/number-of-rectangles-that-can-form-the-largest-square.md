Each rectangle `[l, w]` can be cut into any square whose side is at most `min(l, w)`. Let `maxLen` be the largest such side over all rectangles; you must count how many rectangles can produce a square of exactly `maxLen`. The naive traps are computing rectangle areas (irrelevant - the limiting dimension is the shorter side) or sorting every side first, and, more subtly, incrementing the counter when a new larger maximum appears instead of resetting it.

## The key observation

A rectangle's best square is determined by its shorter side alone, and the answer only needs two pieces of state as you scan: the best side seen so far and how many rectangles achieved it. A single pass suffices.

## Approach

- Initialize `mx = 0` (largest square side so far) and `ans = 0` (how many rectangles reach it).
- For each rectangle `[l, w]`, let `x = min(l, w)`.
- If `x > mx`, a strictly better square exists: set `mx = x` and reset `ans = 1`, because all previous counts refer to a smaller side.
- Else if `x == mx`, increment `ans`.
- Otherwise ignore the rectangle.
- Return `ans`.

```text
mx = 0
ans = 0
for (l, w) in rectangles:
    x = min(l, w)
    if x > mx:
        mx = x
        ans = 1
    else if x == mx:
        ans += 1
return ans
```

After each prefix of the array, `mx` is the maximum `min(l, w)` over that prefix and `ans` is the number of rectangles in the prefix whose value equals `mx`. This invariant holds initially (empty prefix) and is preserved by each case: a larger value becomes the unique new maximum with count 1, an equal value adds one, a smaller value changes nothing. At the end of the scan, `mx` is exactly `maxLen` and `ans` counts exactly the rectangles that can form it, since a rectangle can form a square of side `maxLen` precisely when `min(l, w) >= maxLen`, which given the definition of `maxLen` means equality.

## Complexity

- **Time:** $O(n)$ - one pass over the rectangles.
- **Space:** $O(1)$ - only two counters are kept.

## Edge cases

- A single rectangle: it defines `maxLen`, answer 1.
- All rectangles have the same shorter side: answer $n$.
- A new maximum appears late: earlier counts are discarded, answer 1.
- A new maximum appears early and several equal ones follow: all are counted.
- Very large sides (up to $10^9$): no area is computed, so nothing overflows.
- `l < w` or `l > w`: irrelevant, `min` is symmetric.
