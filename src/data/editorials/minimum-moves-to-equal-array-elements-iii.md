Each move may only increase a single element by 1, and the goal is to make every element equal with the fewest moves. The tempting trap is the median trick from the classic "minimum moves to equalize" problem - that works when you may move elements both up and down, and here it would be wrong.

## The key observation

Because moves only increase values, the final common value `t` must be at least every element, so `t >= max(nums)`. The total cost is `sum(t - nums[i]) = t * n - sum(nums)`, which is increasing in `t`. The cheapest feasible target is therefore `max(nums)` itself, and no search is needed.

## Approach

Scan once to find the maximum and the sum, then return `max * n - sum`.

```text
mx = max(nums)
s = sum(nums)
return mx * n - s
```

The invariant is that any valid final configuration has common value `t >= mx` with cost `t * n - s`; since this expression grows with `t`, the minimum over all feasible `t` is attained at the smallest one, `t = mx`. The formula counts, for each element, exactly how many increments it needs to reach `mx` - `(mx - nums[i])` per element, summed - so the returned value equals the true minimum move count. No element ever needs to exceed `mx`, and no arrangement achieving `mx` requires fewer moves, since every element below the maximum must be raised to it one unit at a time.

## Complexity

- **Time:** $O(n)$ - one pass for the maximum, one for the sum.
- **Space:** $O(1)$.

## Edge cases

- All elements already equal: the answer is 0.
- `n == 1`: `mx * 1 - sum = 0`.
- Values and `n` are both at most 100, so the result stays under 10,000 - plain integers suffice.
- Do not confuse this with the two-directional variant: equalizing to the median would be cheaper but unreachable with increase-only moves.