Start at index `0`, hop to any larger index until reaching `n - 1`; a hop from `i` to `j` scores `(j - i) * nums[j]`. Maximize the total. With `n <= 1000` an `O(n^2)` DP is comfortably fast, but enumerating hop sequences is exponential, and the tempting greedy "hop one index at a time" is badly wrong: it only collects `sum(nums[1..])` and ignores that skipping to a large value multiplies it by the jump length.

## The key observation

The future score from an index depends only on that index, not on how you got there: after landing at `j`, the remaining problem is identical. That optimal-substructure property turns the exponential search into a DP over positions.

## Approach

Let `dp[i]` be the best score from `i` to the end. From `i` you may hop to any `j > i`, earning `(j - i) * nums[j]` plus `dp[j]`; take the maximum. `dp[n - 1] = 0` because you are already at the end. The reference computes this with a memoized recursion from `0`.

```text
memo = {}
dfs(i):
    if i == n - 1: return 0
    if i in memo: return memo[i]
    best = 0
    for j in i + 1 .. n - 1:
        best = max(best, (j - i) * nums[j] + dfs(j))
    memo[i] = best
    return best
return dfs(0)
```

Every hop sequence from `i` to the end decomposes uniquely into its first hop `i -> j` and a sequence from `j`; by induction on `n - 1 - i`, `dfs(j)` is optimal for the suffix, so maximizing over `j` yields the optimal `dfs(i)`. The base `i = n - 1` is the empty continuation with score `0`. Memoization evaluates each index once, and each evaluation scans its suffix.

## Complexity

- **Time:** `O(n^2)` - `n` states with up to `n` transitions each.
- **Space:** `O(n)` for the memo and recursion stack.

## Edge cases

- `n = 2`: forced single hop, score `nums[1]`.
- All values positive (guaranteed): never stopping early is fine, and the last index has no choices.
- Equal values: skipping versus stopping is a tie, and the max handles it.
- Overflow: hop lengths sum to `n - 1`, so the total is at most `(n - 1) * max(nums)`, about `10^8` - it fits in 32 bits.
- A large value late in the array often dominates: `[1, 5, 8]` scores `16` by jumping `0 -> 2` rather than `13` via `0 -> 1 -> 2`.
