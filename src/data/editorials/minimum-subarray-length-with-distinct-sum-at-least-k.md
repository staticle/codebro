You are given an integer array `nums` of length up to $10^5$ with values in $[1, 10^5]$, and a target `k` up to $10^9$. You must return the minimum length of a subarray whose **distinct** values sum to at least `k`, or -1 if none exists. The naive trap is prefix sums: the distinct-value sum is not additive, because a value repeated inside a window counts once, so `distinctSum(l..r)` cannot be derived from prefix sums by subtraction. Brute force over all subarrays is also too slow at $10^5$.

## The key observation

All values are positive, so enlarging a window never decreases its distinct-value sum. That monotonicity is exactly what a sliding window needs: once a window is valid, the only way to lose validity is to shrink from the left, and the shortest valid window ending at each right end is found by shrinking until one step before invalidity.

## Approach

Keep a hash map `cnt` of value multiplicities inside `nums[l..r]` and a running `s`, the sum of values whose count is positive. When `nums[r]` is seen for the first time in the window, add it to `s`. Then, while `s >= k`, record the window length `r - l + 1`, remove `nums[l]` from the window, and subtract it from `s` only when its count drops to zero - the value leaves the distinct sum exactly when its last copy leaves. Track the best length in `ans`, initialized to `n + 1` so "never valid" is detectable.

```text
cnt = {}, s = 0, l = 0, ans = n + 1
for r, x in enumerate(nums):
    cnt[x] += 1
    if cnt[x] == 1:
        s += x
    while s >= k:
        ans = min(ans, r - l + 1)
        cnt[nums[l]] -= 1
        if cnt[nums[l]] == 0:
            s -= nums[l]
        l += 1
return -1 if ans > n else ans
```

The invariant is that at every point `cnt[v]` equals the multiplicity of `v` in `nums[l..r]`, and `s` equals the sum of the distinct values present in that window; both are maintained by the two count transitions above. Because values are positive, `s` only grows as `r` advances and only shrinks as `l` advances, so for each right end the inner loop records every valid window length encountered while shrinking, and the last one before the loop exits is the shortest valid window with that right end. Every subarray has some right end, so the global minimum is captured exactly once per candidate.

## Complexity

- **Time:** $O(n)$ - each index enters and leaves the window once, with amortized $O(1)$ hash operations.
- **Space:** $O(n)$ for the map in the worst case.

## Edge cases

- Duplicates do not double-count: `[2,2,3,1]` with `k = 4` answers 2, via `[2,3]` or `[3,1]`.
- A single large element wins: `[5,5,4]` with `k = 5` answers 1.
- `k` larger than the sum of all distinct values: no window is ever valid, return -1.
- `k = 1`: the first element alone is valid, answer 1.
- The distinct sum can reach $10^{10}$, so the references keep `s` in 64-bit (`long`, `int64`, `long long`).
