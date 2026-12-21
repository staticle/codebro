Increment individual cells of a grid so that every column is strictly increasing from top to bottom, minimizing the number of increments. Dimensions are at most 50x50, so an `O(mn)` scan is intended. The naive trap is to treat rows or the whole grid as one sequence, or to consider decrementing: only increments are allowed, and columns are completely independent of each other.

## The key observation

Within one column the requirement is `grid[0][j] < grid[1][j] < ... < grid[m-1][j]`. Cells never move between columns and each belongs to exactly one column, so the answer is the sum of per-column costs. In a column, scanning top to bottom and keeping each value as small as allowed is optimal: if the previous kept value is `pre`, the current cell must become at least `pre + 1`, and making it larger only forces more increments below.

## Approach

For each column, start with `pre = -1` - all values are non-negative, so `-1` is below any cell. For each cell `cur` from top to bottom: if `pre < cur` it already fits, so set `pre = cur`; otherwise raise it to `pre + 1`, add `(pre + 1) - cur` to the answer, and set `pre = pre + 1`. Sum over columns.

```text
ans = 0
for each column j:
    pre = -1
    for i in 0..m-1:
        cur = grid[i][j]
        if pre < cur:
            pre = cur
        else:
            pre = pre + 1
            ans += pre - cur
return ans
```

Invariant after row `i`: `pre` is the smallest possible adjusted value of cell `(i, j)`, and `ans` holds the minimum increments for the first `i + 1` cells of that column. If `cur > pre`, any valid adjusted value is at least `cur`, so keeping `cur` is optimal. Otherwise every valid value is at least `pre + 1`, and raising exactly to `pre + 1` satisfies strict increase while minimizing both the increments and the value seen by lower cells. Induction makes each column minimal, and summing independent columns preserves optimality.

## Complexity

- **Time:** `O(m n)` - each cell is inspected once.
- **Space:** `O(1)` extra.

## Edge cases

- A single row: no pair to compare, answer `0`.
- Already strictly increasing columns: every cell takes the first branch, answer `0`.
- Equal adjacent cells: the lower one gets exactly one increment.
- A long column of equal values: increments `0, 1, 2, ...`.
- Zero values: `pre = -1` is a safe sentinel because cells are non-negative.
- The answer stays small: at most about `n * m * (m + maxValue)`, well within 32 bits.
