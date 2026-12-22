A robot starts at the top-left cell of an `m × n` grid and may move one cell up, down, left or right at a time, but it may only enter a cell `(i, j)` whose digit sums satisfy `digitSum(i) + digitSum(j) <= k`. Count the cells it can reach. Here `m, n <= 100` and `k <= 20`, so the grid is small but not every allowed cell is reachable: a row or column whose digit sum alone exceeds `k` acts as a wall, and cells with a small digit sum can sit behind it. Counting allowed cells with a formula, or flood-filling without a visited set, are the two classic traps.

## Approach

Depth-first search from `(0, 0)` that only moves right and down. Reject a cell when it leaves the grid, has already been visited, or its digit sum exceeds `k`; otherwise mark it visited and add `1` plus the results of the two recursive calls.

```text
digit(x) = x / 10 + x % 10        # coordinates are below 100

dfs(i, j):
    if i >= m or j >= n: return 0
    if (i, j) in visited: return 0
    if digit(i) + digit(j) > k: return 0
    visited.add((i, j))
    return 1 + dfs(i + 1, j) + dfs(i, j + 1)

return dfs(0, 0)
```

## The key observation

Restricting the search to right and down moves loses nothing. If a cell is reachable at all, take a shortest path to it inside the allowed region: a shortest grid path from `(0, 0)` to `(i, j)` has exactly `i + j` steps, all of them right or down. So every reachable cell is also reachable monotonically, and the monotone DFS visits exactly the reachable set. `digit` only needs to handle values below 100, which is guaranteed because the bounds check runs first and short-circuits.

## Correctness

The `visited` set contains exactly the cells already counted, so each reachable cell contributes exactly once and revisits contribute nothing. The pruning conditions are exactly the rules of the problem: outside the grid, blocked by digit sum, or already counted. By induction over the recursion, `dfs(i, j)` returns the number of not-yet-counted cells reachable monotonically from `(i, j)`, so `dfs(0, 0)` is the answer.

## Complexity

- **Time:** `O(mn)` - each cell is entered at most once.
- **Space:** `O(mn)` for `visited`, plus `O(m + n)` recursion depth.

## Edge cases

- `k = 0`: only `(0, 0)` qualifies, answer 1.
- `m = 1` or `n = 1`: a single row or column, the DFS degenerates to a line.
- A blocked row or column separates the grid: cells past it are never counted.
- `k = 20` with a `100 × 100` grid: almost every cell is reachable.
- Digit sum of a coordinate such as 19 is 10, larger than that of 20 - reachability must never assume digit sums grow with the coordinate.
