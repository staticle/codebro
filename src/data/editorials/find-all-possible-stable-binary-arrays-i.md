We count binary arrays with exactly `zero` zeros and `one` ones in which every subarray longer than `limit` contains both digits, modulo $10^9+7$. The forbidden pattern is a window of more than `limit` equal digits, so this is a run-length constraint. Enumerating the $\binom{zero+one}{zero}$ arrays is the naive trap; with counts up to 200 there are far too many.

## The key observation

A subarray longer than `limit` misses one digit exactly when it is a run of equal digits. So the condition is equivalent to: every maximal run has length at most `limit`. It is enough to forbid runs of length `limit + 1`.

## Approach

Memoized DFS over the remaining counts. `dfs(i, j, k)` is the number of valid completions with `i` zeros and `j` ones left when the next digit must be `k`; the run constraint is enforced inside the recurrence.

- If `i == 0`, only ones remain: valid iff `k == 1` and `j <= limit`. Symmetrically for `j == 0`.
- If `k == 0`, place a zero. The unconstrained rest is `dfs(i-1, j, 0) + dfs(i-1, j, 1)` - after this zero the next digit may be either. Subtract completions whose run of zeros after this one would exceed `limit`: those start with `limit` more zeros followed by a one, i.e. `dfs(i-limit-1, j, 1)` when `i-limit-1 >= 0`.
- If `k == 1`, the mirror image.

The answer is `dfs(zero, one, 0) + dfs(zero, one, 1)` modulo the prime.

```text
dfs(i, j, k):
    if i == 0: return (k == 1 and j <= limit) ? 1 : 0
    if j == 0: return (k == 0 and i <= limit) ? 1 : 0
    if memo[i][j][k] is set: return memo[i][j][k]
    if k == 0:
        res = dfs(i-1, j, 0) + dfs(i-1, j, 1)
        if i - limit - 1 >= 0: res -= dfs(i - limit - 1, j, 1)
    else:
        res = dfs(i, j-1, 0) + dfs(i, j-1, 1)
        if j - limit - 1 >= 0: res -= dfs(i, j - limit - 1, 0)
    memo[i][j][k] = res mod (10^9 + 7)
    return memo[i][j][k]

return (dfs(zero, one, 0) + dfs(zero, one, 1)) mod (10^9 + 7)
```

By induction on `i + j`, `dfs` counts exactly the valid completions: the two positive terms count every completion beginning with `k`, and the subtracted term is precisely the set whose run of `k` is too long, since such a completion has the form `k^(limit+1)` followed by a completion starting with the other digit. The base cases are the single-color suffixes, valid exactly when they start with the required digit and fit within `limit`. The two initial calls cover arrays starting with either digit, and additions are taken modulo the prime.

## Complexity

- **Time:** `O(zero * one)` states, each `O(1)`; with `limit <= 200` this is at most ~80,000 states.
- **Space:** `O(zero * one)` for the memo table plus `O(zero + one)` recursion depth.

## Edge cases

- `limit >= max(zero, one)`: the constraint is vacuous and the answer is $\binom{zero+one}{zero}$ mod the prime.
- `limit = 1`: only alternating arrays are stable; the answer is `2` when `zero == one`, `1` when they differ by one, else `0`.
- `zero = one = 1, limit = 2`: both `01` and `10`, answer `2`.
- `zero = 3, one = 3, limit = 2`: answer `14`.
- One color exhausted in the middle of the DFS is handled by the base cases, not by a separate branch.
