Start from the empty string and repeatedly append either `zero` copies of `'0'` or `one` copies of `'1'`. Count the distinct strings whose length is between `low` and `high` inclusive, modulo `10^9 + 7`. `high` reaches 10^5. The naive trap is enumerating strings or operation sequences - exponential - and even counting sequences recursively without memoization re-explores the same lengths over and over, since a length can be reached in many orders.

## The key observation

Only the current length matters. A finished string has a unique last block: if it ends in `'0'`, the last append added exactly `zero` zeros; if it ends in `'1'`, exactly `one` ones. So the number of strings of length `i` satisfies `dp[i] = dp[i - zero] + dp[i - one]` with `dp[0] = 1`, and the answer is the sum of `dp[i]` for `i` in `[low, high]`. The reference writes the same recurrence top-down: `dfs(i)` counts good completions from length `i`.

## Approach

- `dfs(i)`: if `i > high`, return `0`.
- Otherwise start with `1` if `low <= i <= high` (stop here - a good string), and add `dfs(i + zero) + dfs(i + one)`.
- Memoize on `i`, reduce modulo `10^9 + 7`, and return `dfs(0)`.

```text
MOD = 10^9 + 7
memo = {}

dfs(i):
    if i > high:
        return 0
    if i in memo:
        return memo[i]
    ways = 0
    if low <= i <= high:
        ways += 1
    ways += dfs(i + zero)
    ways += dfs(i + one)
    memo[i] = ways % MOD
    return memo[i]

return dfs(0)
```

`dfs(i)` counts exactly the append sequences starting at length `i` whose final length lies in `[low, high]`, by induction on `high - i`: stopping contributes one string when `i` is in range, and every nonempty extension begins with either a zero-block or a one-block, which are disjoint because the last block's character and length are determined by the final string. Each good string corresponds to exactly one such sequence, so `dfs(0)` is the required count. Reducing modulo at every state is safe because the count is only ever combined by addition.

## Complexity

- **Time:** `O(high)` - one state per length, constant work each.
- **Space:** `O(high)` for the memo, plus recursion depth up to `high / min(zero, one)`.

## Edge cases

- `low = high`: only strings of exactly that length count.
- `zero = one`: the two branches still produce different strings (`'0'` blocks versus `'1'` blocks), so both are counted.
- `zero > high` (or `one > high`): that branch contributes nothing.
- Both block sizes above `high`: the answer is `0`.
- Many orders reaching the same length (`zero = 1, one = 2`, length `3`): memoization is what merges them.
- Deep recursion: with `zero = one = 1` the top-down depth is `high`; the equivalent bottom-up table avoids stack limits.
