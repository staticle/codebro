Count the non-empty contiguous subarrays of `nums` whose maximum lies in `[left, right]`. With $n$ up to $10^5$, enumerating subarrays is $O(n^2)$. The usual two-pointer instinct is also awkward here: the condition is two-sided, and a window whose maximum is below `left` is not simply "good" or "bad" - it may become good when extended over a large enough element, or stay bad when extended over an element above `right`.

The reference sidesteps the two-sided condition by counting one-sided predicates and subtracting.

## The key observation

For a threshold `x`, a subarray has maximum $\le x$ exactly when every element in it is $\le x$. That predicate is easy to count and monotone in `x`. Since

$$\max \in [left, right] \iff (\max \le right) \text{ and not } (\max \le left - 1),$$

the answer is `F(right) - F(left - 1)`, where `F(x)` counts subarrays with all elements $\le x$.

## Approach

Compute `F(x)` in one pass. Keep `run`, the length of the current suffix of elements $\le x$ ending at the current position. If the current value is above `x`, the run resets to 0; otherwise it grows by one. Every subarray ending here with all elements $\le x$ must start somewhere inside that suffix, and each of the `run` start positions gives a distinct valid subarray, so add `run` to the total. Summing over all right endpoints counts each subarray exactly once.

```text
F(x):
    total = 0, run = 0
    for v in nums:
        run = 0 if v > x else run + 1
        total += run
    return total

return F(right) - F(left - 1)
```

For a subarray with maximum `M`, the first term contributes 1 exactly when `M <= right`, and the second contributes 1 exactly when `M <= left - 1`. Their difference is 1 precisely when `left <= M <= right`, and 0 otherwise. Summing over all subarrays gives the desired count. Elements above `right` split the array into independent segments, which the reset to zero handles automatically.

## Complexity

- **Time:** $O(n)$ - two linear passes.
- **Space:** $O(1)$ - two counters and a running total, reused across both calls.

## Edge cases

- `left == right`: only subarrays whose maximum equals that value are counted.
- `left = 0`: `F(-1)` is 0 because no maximum is negative, so the answer is just `F(right)`.
- All elements below `left`: `F(right)` and `F(left - 1)` agree on them, so nothing is overcounted.
- An element above `right`: it terminates the run, so no subarray crossing it is counted by `F(right)`; `F(left - 1)` also excludes it.
- Single element inside the range: contributes exactly one subarray.
- Duplicates of exactly `left` or `right`: the inclusive comparisons keep them.

