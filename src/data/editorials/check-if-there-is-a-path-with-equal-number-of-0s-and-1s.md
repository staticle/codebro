You are given a binary matrix and may move only right or down, from `(0, 0)` to `(m - 1, n - 1)`. Decide whether some path contains the same number of `0`s and `1`s. Enumerating all paths is exponential, and a plain DFS without memoization re-explores the same cell with the same counts repeatedly. A useful fact: every path visits exactly `m + n - 1` cells, so if that number is odd the answer is `false`; otherwise each valid path needs exactly half ones and half zeros.

## The key observation

At a cell `(i, j)` the only state that matters is how many ones the path has collected so far, call it `k` - the number of zeros is determined: `i + j + 1` cells were visited, so zeros `= i + j + 1 - k`. Let `s = (m + n - 1) / 2`. Once `k > s`, or zeros exceed `s`, no continuation can fix the imbalance, because both counts only grow. And two paths arriving at the same `(i, j)` with the same `k` are interchangeable for the future, so the search can be memoized on `(i, j, k)`.

## Approach

The reference runs a cached DFS:

1. Compute `s = m + n - 1`; return `false` if it is odd, otherwise halve it.
2. `dfs(i, j, k)`: return `false` if out of bounds.
3. Add `grid[i][j]` to `k`; return `false` if `k > s` or `i + j + 1 - k > s`.
4. At the destination, return whether `k == s`.
5. Otherwise return `dfs(i + 1, j, k) or dfs(i, j + 1, k)`.

```text
m, n = dimensions
s = m + n - 1
if s is odd: return false
s = s / 2

dfs(i, j, k) memoized:
    if i >= m or j >= n: return false
    k += grid[i][j]
    if k > s or i + j + 1 - k > s: return false
    if i == m - 1 and j == n - 1: return k == s
    return dfs(i + 1, j, k) or dfs(i, j + 1, k)

return dfs(0, 0, 0)
```

On entry to `dfs(i, j, k)` the value `k` is the ones count of some path from the start to `(i, j)`, and `i + j + 1 - k` is its zeros count. Any extension can only increase both counts, so exceeding `s` in either direction is fatal - pruning loses no solution. The future depends only on `(i, j, k)` - zeros are a function of them and the moves do not depend on the route - so caching cannot discard a path that would lead to success. At the destination exactly `2s` cells have been visited, so equal zeros and ones is equivalent to `k == s`. The DFS tries both moves, so it finds a path whenever one exists.

## Complexity

- **Time:** `O(m * n * (m + n))` - at most `m * n * (s + 1)` states, each constant work.
- **Space:** `O(m * n * (m + n))` for the memo table.

## Edge cases

- `m + n - 1` odd: impossible by parity, returns `false` without searching.
- One row or one column: exactly one path, decided purely by its counts.
- All ones or all zeros: pruned as soon as `s` is exceeded.
- The start cell is counted by `i + j + 1`.
- The destination test happens after pruning, so an over-full path is rejected first.
