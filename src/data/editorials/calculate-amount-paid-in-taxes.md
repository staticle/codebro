`brackets` lists tax bands as `[upper, percent]`, sorted by upper bound, and `income` is taxed progressively: each band's rate applies only to the dollars between the previous upper bound and this one. The bounds are tiny, so speed is not the issue; the traps are off-by-one slicing (the first band starts at 0 dollars, not at `upper_0`) and forgetting to clamp once income runs out - a band above the income must contribute nothing, not negative dollars.

## Approach

Walk the brackets once, remembering `prev`, the upper bound of the previous bracket. The dollars taxed in the current bracket are the part of `(prev, upper]` that lies at or below `income`: `max(0, min(income, upper) - prev)`. Multiply by the rate and accumulate, then set `prev = upper`. The problem guarantees the last upper bound is at least `income`, so every dollar is taxed by the end. Accumulate in integer "percent-dollars" and divide by 100 once at the end to avoid floating-point drift.

```text
ans = 0
prev = 0
for (upper, percent) in brackets:
    ans += max(0, min(income, upper) - prev) * percent
    prev = upper
return ans / 100
```

Invariant: after the bracket with upper bound `u` is processed, `prev = u` and `ans` is 100 times the tax owed on the first `min(income, u)` dollars. Both hold trivially before the first bracket. The step adds exactly the tax on the new slice `(prev, min(income, upper)]`, so the invariant carries over. When the last bracket is processed, `min(income, last upper) = income` by the guarantee, so `ans / 100` is the full tax. The `max(0, ...)` is what keeps later brackets harmless once `prev >= income`.

## Complexity

- **Time:** $O(b)$ for `b = brackets.length` (at most 100).
- **Space:** $O(1)$ beyond the input.

## Edge cases

- `income = 0`: every slice is empty, answer 0.
- Income inside the first bracket: only `min(income, upper_0)` dollars are taxed.
- A 0% bracket contributes nothing.
- `income` exactly equal to an upper bound: that bracket is fully taxed and the next slice starts at size 0.
- Brackets beyond the income: the clamp makes their contribution 0.
- The integer accumulator stays small (at most $1000 \times 100$), but the final division must be floating point.
