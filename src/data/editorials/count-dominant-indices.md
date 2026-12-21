An index `i` is dominant when `nums[i]` is strictly greater than the average of all elements to its right, and the task is to count the dominant indices of `nums`. The rightmost index is never dominant because its suffix is empty. The constraints are tiny (`n` up to 100), so a quadratic recompute would pass, but the trap is the redundant work: recomputing the suffix sum or the average at every index. The reference solution instead sweeps right to left once, carrying a running suffix sum.

## The key observation

Dominance compares a value to `suffixSum / suffixCount`. As `i` moves one step left, the count grows by exactly one and the sum grows by exactly `nums[i]`, so a single running total replaces every recomputation. The division can be avoided altogether by cross-multiplying.

## Approach

Sweep from right to left, maintaining `suf`, the sum of the elements strictly to the right of the current index. Initialize `suf` to `nums[n-1]`, which is the suffix seen from index `n-2`. For each `i` from `n-2` down to `0`, test dominance and then fold `nums[i]` into `suf` so it is ready for the next index to the left. The Python reference compares `nums[i] > suf / (n - i - 1)` directly; the TypeScript reference cross-multiplies to `nums[i] * (n - i - 1) > suf`, which is the same inequality because the count is positive, and keeps the test in integers.

```text
n = length(nums)
suf = nums[n - 1]
ans = 0
for i from n - 2 down to 0:
    if nums[i] * (n - i - 1) > suf:   // nums[i] > average of suffix
        ans += 1
    suf += nums[i]
return ans
```

The invariant is that just before testing index `i`, `suf` equals the sum of `nums[i+1..n-1]`, so the comparison is exactly the definition of dominance with the correct count `n - i - 1`. The base `suf = nums[n-1]` is right for the first tested index `n-2`, and each step extends the suffix by one element as `i` moves left, so every index except the last is tested exactly once against its true suffix.

## Complexity

- **Time:** $O(n)$ - a single right-to-left pass.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- `n = 1`: the loop body never runs, so the answer is 0.
- Strictness: a value exactly equal to the suffix average is not dominant.
- All elements equal: every value equals its suffix average, so the answer is 0.
- The count is `n - i - 1`, excluding `i` itself; using `n - i` is the classic off-by-one.
- With cross-multiplication the product is at most $100 \cdot 99$, safe in every integer type; the constraints also make a float comparison safe here.
