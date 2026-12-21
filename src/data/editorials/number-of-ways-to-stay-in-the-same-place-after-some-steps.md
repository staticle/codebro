A pointer starts at index `0` of an array of length `arrLen`. In each of `steps` steps it moves left, right, or stays, and it may never leave `[0, arrLen - 1]`. Count the sequences that end at index `0`, modulo `10^9 + 7`.

Enumerating the `3^steps` sequences is hopeless for `steps = 500`. The natural DP is over (position, steps left), but `arrLen` can be `10^6`, which looks too large to index - until you notice how far the pointer can ever be.

## The key observation

With `j` steps remaining, a pointer at position `i` can only return to `0` if `i <= j`, since each step changes the position by at most one. Positions beyond `j` contribute zero, so the reachable state space is a triangle of at most `(steps + 1)^2 / 2` states regardless of `arrLen`. The memoized recursion below simply returns `0` for those states instead of pre-allocating them.

## Approach

Define `dfs(i, j)` as the number of valid continuations that start at position `i` with `j` steps left and end at `0`. Reject out-of-bounds states (`i < 0`, `i >= arrLen`), impossible ones (`i > j`), and exhausted steps (`j < 0`) with `0`. The base case `i == 0 and j == 0` is one way - stop exactly at the target. Otherwise sum `dfs(i-1, j-1) + dfs(i, j-1) + dfs(i+1, j-1)` modulo `10^9 + 7`, memoizing each result.

```text
mod = 10^9 + 7
memo = {}

dfs(i, j):
    if i > j or i >= arrLen or i < 0 or j < 0: return 0
    if i == 0 and j == 0: return 1
    if (i, j) in memo: return memo[(i, j)]
    ans = 0
    for k in -1..1:
        ans = (ans + dfs(i + k, j - 1)) mod
    memo[(i, j)] = ans
    return ans

return dfs(0, steps)
```

The invariant is that `dfs(i, j)` equals the number of length-`j` walks from `i` that stay in bounds and end at `0`. Each such walk begins with exactly one of the three moves, and those classes are disjoint, so the sum is exact; the guards discard exactly the prefixes that can never be completed. Memoization only reuses equal subproblems, so it does not change the value - by induction on `j` every state stores the correct count, and `dfs(0, steps)` is the answer.

## Complexity

- **Time:** `O(steps * min(arrLen, steps + 1))` states, each doing three constant-time transitions and a modulo.
- **Space:** `O(steps * min(arrLen, steps + 1))` for the memo table, plus `O(steps)` recursion depth.

## Edge cases

- `arrLen = 1`: the pointer can only stay, so exactly one way exists for any `steps`.
- `steps = 1`: staying at `0` is the only way to end at `0`, answer `1`.
- `arrLen` much larger than `steps`: the `i > j` cut keeps the table at `O(steps^2)`.
- `steps = 2, arrLen = 4`: `Right, Left` and `Stay, Stay` give `2`.
- Moving right twice with no steps left to return is pruned by `i > j`, never counted.
- Values are reduced modulo `10^9 + 7` at every addition to avoid overflow.
