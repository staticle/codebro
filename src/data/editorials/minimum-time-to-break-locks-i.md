Up to 8 locks, each needing `strength[i]` energy; the sword gains `x` energy per minute, where `x` starts at 1 and grows by `k` after every break, and energy resets to 0 each time. A lock takes `ceil(strength[i] / x)` minutes at factor `x`. Order matters, and greedy by strength is unsafe because rounding and the growing factor make the marginal benefit of when to break a lock non-obvious.

## The key observation

The factor for the next lock depends only on how many locks are already broken, not which ones: `x = 1 + k * popcount(mask)`. That makes the state exactly the subset of broken locks, and `n <= 8` keeps `2^n` states tiny.

## Approach

- Memoized `dfs(mask)`: minimum remaining minutes once the locks in `mask` are broken.
- Base: all broken, return 0.
- Compute `x` from the popcount.
- Try every unbroken lock `j` as the next one: `ceil(strength[j] / x) + dfs(mask | (1 << j))`.
- Take the minimum and cache it.

```text
dfs(mask):
    if mask == (1 << n) - 1:
        return 0
    if memo[mask] != -1:
        return memo[mask]
    x = 1 + k * popcount(mask)
    ans = infinity
    for j = 0..n-1 where bit j is not set in mask:
        ans = min(ans, ceil(strength[j] / x) + dfs(mask | (1 << j)))
    memo[mask] = ans
    return ans

return dfs(0)
```

Every complete strategy is a permutation of the locks, and the recurrence tries every possible next lock, so by induction on the number of remaining locks it evaluates every permutation and returns the minimum. The cost of a step depends on `mask` only through the popcount, so two orders reaching the same mask have identical futures; caching by mask is therefore sound and does not conflate different costs, because the accumulated cost is carried by the caller's sum.

## Complexity

- **Time:** `O(2^n * n)` - each state tries at most `n` moves.
- **Space:** `O(2^n)` for the memo and recursion.

## Edge cases

- `n = 1`: `ceil(strength[0] / 1)`.
- Very large strengths: use `(s + x - 1) / x` with 64-bit arithmetic to avoid overflow.
- `k` large: breaking a cheap lock first raises the factor for everyone, so the exhaustive search is what makes the answer trustworthy.
- Equal strengths: any order is equivalent, and the DP deduplicates them through the memo.
- The factor is at least 1, so every lock takes at least one minute.
