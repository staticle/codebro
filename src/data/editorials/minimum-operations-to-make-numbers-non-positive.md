Each operation picks one index `i`, subtracts `x` from `nums[i]` and `y` from every other element. With `n` up to `10^5` and values up to `10^9`, simulating operations is hopeless and the answer itself can be large. The constraint that matters is `y < x`: being chosen is strictly better than being passed over. The naive traps are greedily choosing the current maximum each time (expensive to simulate and not obviously optimal) and forgetting that after `t` operations every element has already absorbed `t * y` damage whether or not it was ever chosen.

## The key observation

After `t` operations, if element `i` was chosen `k_i` times it received `k_i * x + (t - k_i) * y = t * y + k_i * (x - y)` damage, and `sum(k_i) = t`. For a fixed `t` the only question is whether the required choices fit in the budget.

## Approach

For a candidate `t`, element `v` is already non-positive when `v <= t * y`. Otherwise it needs `k >= (v - t * y) / (x - y)` choices, so the minimum is `ceil((v - t * y) / (x - y))`. Sum these requirements and compare with `t`: feasible iff the sum is at most `t`, because surplus choices can be dumped on any element and extra damage never hurts. Feasibility is monotone in `t` - the budget grows while each requirement shrinks - so binary search the smallest feasible `t` in `[0, max(nums)]`. The upper bound is always feasible since `y >= 1` gives `t * y >= max(nums)`.

```text
function check(t):
    cnt = 0
    for v in nums:
        if v > t * y:
            cnt += ceil((v - t * y) / (x - y))
    return cnt <= t

lo, hi = 0, max(nums)
while lo < hi:
    mid = (lo + hi) // 2
    if check(mid): hi = mid
    else: lo = mid + 1
return lo
```

For a fixed `t`, an element chosen `k_i` times ends at `v_i - t * y - k_i * (x - y)`, so all elements are non-positive iff `k_i >= need_i` for every `i`. Counts with `sum(k_i) = t` exist iff `sum(need_i) <= t`: necessity is immediate, and sufficiency takes `k_i = need_i` and distributes the remaining choices arbitrarily. Hence `check(t)` is exact. It is monotone: going from `t` to `t + 1` lowers each numerator by `y > 0`, so no requirement increases, while the budget grows by one. The predicate therefore flips from false to true once, and the binary search returns the minimum feasible `t`.

## Complexity

- **Time:** $O(n \log(\max nums))$ - each check is one linear scan, and the search takes about 30 steps for $10^9$.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- Single element: the answer is `ceil(nums[0] / x)`, since only that element can ever be chosen.
- `t = 0` is never feasible for non-empty positive input, so the answer is at least 1.
- Large values: `t * y` can reach $10^{18}$, so typed languages need 64-bit arithmetic (the Java reference uses `long`).
- `x - y >= 1` always, so the division is well defined.
- Many small elements: `max(nums)` may overestimate the answer, but binary search still finds the minimum.
- Elements already small: those with `v <= t * y` contribute zero required choices.
