The only operation that shortens `s` removes a prefix, so the state of any sequence of moves is just the remaining suffix `s[i:]`. From that state we may delete the whole suffix, or delete `j` characters when `1 <= j <= (n - i) / 2` and the two adjacent blocks `s[i:i+j]` and `s[i+j:i+j+j]` are equal, moving to `s[i+j:]`. The naive recursion tries every `j` at every state and re-solves the same suffixes exponentially often; even memoizing it, comparing the blocks by slicing costs `O(n)` each time, which pushes the worst case toward `O(n^3)` at `n = 4000`. The reference precomputes longest common prefixes so each comparison is `O(1)`.

## The key observation

Let `f(i)` be the maximum number of operations needed to delete `s[i:]`. Then `f(n) = 0` and `f(i)` is the best of deleting everything (`1`) or, for every matching `j`, `1 + f(i + j)`. If `g[i][j]` is the length of the longest common prefix of the suffixes starting at `i` and `j`, then `g[i][j] = g[i+1][j+1] + 1` when `s[i] == s[j]` and `0` otherwise, and the block test is simply `g[i][i+j] >= j`.

## Approach

- Fill `g` from the bottom right: for `i` from `n-1` down to `0` and `j` from `i+1` to `n-1`, set `g[i][j] = g[i+1][j+1] + 1` if the characters match.
- Memoize `f` and run `dfs(0)`.
- In `dfs(i)`, return `0` at `i == n`, otherwise start with `ans = 1`.
- For each `j` up to `(n - i) / 2`, if `g[i][i+j] >= j`, update `ans = max(ans, 1 + dfs(i+j))`.
- Cache and return `ans`.

```text
for i = n-1 down to 0:
    for j = i+1 to n-1:
        if s[i] == s[j]:
            g[i][j] = g[i+1][j+1] + 1

dfs(i):
    if i == n: return 0
    if f[i] is cached: return f[i]
    ans = 1
    for j = 1 to (n - i) / 2:
        if g[i][i+j] >= j:
            ans = max(ans, 1 + dfs(i+j))
    f[i] = ans
    return ans

return dfs(0)
```

`g[i][j] >= j` holds exactly when the first `j` characters starting at `i` equal those starting at `j`, because the common prefix extends at least `j` characters. By induction on `n - i`, `f(i)` is optimal: any solution's first move is either the full deletion or some legal matching `j`, and after it the remaining problem is exactly `f(i+j)`; taking the maximum over all first moves therefore covers every solution, and the cached value is exact. The base `f(n) = 0` anchors the induction, and `ans = 1` guarantees the full-deletion move is always available.

## Complexity

- **Time:** `O(n^2)` - the table and the memoized search each touch `O(n^2)` pairs.
- **Space:** `O(n^2)` for `g` plus `O(n)` for the cache.

## Edge cases

- `n = 1`: no `j` is legal, answer `1`.
- No equal adjacent halves, e.g. `"abcd"`: answer `1`.
- All equal characters, e.g. `"aaaa"`: every `j` matches, and the answer is `n`.
- Odd remaining length: `j` is capped by integer division, so the unmatched tail is simply deleted in the final operation.
