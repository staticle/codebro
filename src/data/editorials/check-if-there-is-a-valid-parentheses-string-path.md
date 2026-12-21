Given an `m x n` grid of `(` and `)` characters, decide whether some path from the top-left to the bottom-right, moving only down or right, spells a valid parentheses string. The number of paths is astronomical, so enumerating them is the trap. What matters along a path is only the running balance: `(` adds one, `)` subtracts one.

## The key observation

A path is valid exactly when its balance never becomes negative and ends at zero. Since every path has the same length `m + n - 1`, an odd length is immediately impossible, as are a leading `)` and a trailing `(`. The state `(i, j, k)` - cell and balance before entering it - determines every continuation, so failed states can be memoized.

## Approach

- Reject the grid if `(m + n - 1)` is odd, if `grid[0][0]` is `)`, or if `grid[m-1][n-1]` is `(`.
- Define `dfs(i, j, k)` where `k` is the balance before processing cell `(i, j)`.
- Add `+1` for `(` or `-1` for `)`.
- Return `false` if the balance is negative or exceeds `m - i + n - j`, a safe upper bound on the closing parentheses still available.
- At the last cell, return whether the balance is zero.
- Otherwise try moving down and right, memoizing each `(i, j, k)` state.

```text
if (m + n - 1) is odd or grid[0][0] == ')' or grid[m-1][n-1] == '(':
    return false

dfs(i, j, k):
    if (i, j, k) was seen:
        return false
    mark (i, j, k) seen
    k = k + (1 if grid[i][j] == '(' else -1)
    if k < 0 or k > m - i + n - j:
        return false
    if i == m - 1 and j == n - 1:
        return k == 0
    return dfs(i+1, j, k) or dfs(i, j+1, k)

return dfs(0, 0, 0)
```

The invariant is that the `k` passed into a call is the balance of the path prefix before `(i, j)`, so after the update it is the balance including that cell. A negative balance already makes that prefix invalid; later cells cannot undo the violation. A balance larger than the remaining capacity cannot reach zero. Both prunes are therefore safe. The base case is exactly the validity condition for a complete path. Memoization is sound because two paths reaching the same cell with the same balance have identical possible suffixes, and a successful state returns immediately without being revisited. The initial rejects are necessary conditions, not heuristics: an odd-length parentheses string cannot be valid, and a valid string starts with `(` and ends with `)`.

## Complexity

- **Time:** `O(m n (m + n))` - at most that many states, each trying two moves.
- **Space:** `O(m n (m + n))` for the memo table and recursion depth `O(m + n)`.

## Edge cases

- A `1 x 1` grid: the path length is one, so it is rejected as odd.
- A single row or column: only one path exists, and the search handles it without special cases.
- All opening parentheses: the final balance is positive, so the answer is `false`.
- All closing parentheses: the first cell rejects immediately.
- A path that dips negative and later returns to zero: still invalid, and the prune rejects it.
- A valid path can have a large intermediate balance, which is why the upper-bound prune matters for performance rather than correctness.
