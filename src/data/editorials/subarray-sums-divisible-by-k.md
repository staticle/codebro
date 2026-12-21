Given an integer array and `k >= 2`, count the non-empty contiguous subarrays whose sum is divisible by `k`. Values may be negative and `n` reaches `3 * 10^4`, so enumerating all `O(n^2)` subarrays is the naive trap. A sliding window is an equally tempting trap, but it is only valid for non-negative values - a negative element can make a window's sum shrink while the window grows, so the usual monotonicity argument collapses.

## The key observation

Let `P[0] = 0` and `P[t] = nums[0] + ... + nums[t-1]`. The sum of `nums[i..t-1]` is `P[t] - P[i]`, and a difference is divisible by `k` exactly when the two prefixes have the same remainder modulo `k`.

## Approach

1. Start with `cnt = {0: 1}` - one empty prefix with remainder 0 - plus `s = 0` and `ans = 0`.
2. For each `x`: update `s = (s + x) mod k`, add `cnt[s]` to `ans`, then increment `cnt[s]`.
3. Return `ans`.

Adding before incrementing is essential: it counts only pairs with an earlier prefix, never the current one. One caveat for porting: Python's `%` already yields a value in `[0, k)` for positive `k`; languages where the remainder can be negative need `((s % k) + k) % k`.

```text
cnt = {0: 1}; s = 0; ans = 0
for x in nums:
    s = (s + x) mod k        # normalize to 0..k-1
    ans += cnt[s]
    cnt[s] += 1
return ans
```

After processing position `t`, `cnt[r]` is the number of prefixes among `P[0..t]` with remainder `r`. Adding the pre-increment `cnt[s]` counts every subarray ending at `t` whose left endpoint is an earlier prefix with the same remainder - precisely the divisible ones. Every subarray has exactly one right endpoint, so it is counted exactly once, and no pair is double-counted.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(min(n, k))` for the remainder table, since there are only `k` remainder classes.

## Edge cases

- A single element not divisible by `k`: `0`.
- Zero elements: remainder 0, pairing with the empty prefix and with each other.
- All elements multiples of `k`: every subarray counts, `n(n+1)/2`.
- Negative values: the remainder must be normalized, otherwise equal classes split.
- `k` larger than any prefix magnitude: only matching remainders pair up.
- The whole array divisible by `k`: at least that one subarray.
