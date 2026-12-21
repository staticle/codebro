You may start anywhere and repeatedly move to a strictly greater cell in the same row or column; the goal is to maximize the number of visited cells. With up to `10^5` cells and negative values allowed, searching from every cell is far too slow, and treating moves as four-directional misses that a move may jump anywhere along the row or column. The useful state is not the cell you came from but the best path length already achieved in each row and column.

## The key observation

A path ending at `(r, c)` either starts there or comes from some smaller cell in row `r` or column `c`. So its length is `1 + max(best ending in row r, best ending in column c)` over strictly smaller values. Processing values in increasing order maintains exactly those two maxima, and updating them only after an entire equal-value group has been computed prevents moves between equal values.

## Approach

- Bucket the cells by value and visit the buckets in ascending order (a sorted map, or sort the cells).
- Keep `rowMax[r]` and `colMax[c]`: the longest path ending at any cell processed so far in that row or column.
- For every cell of the current bucket, first compute `dp = 1 + max(rowMax[r], colMax[c])` from the pre-group maxima and update the answer.
- Only then apply each `dp` to `rowMax[r]` and `colMax[c]`.

```text
groups = cells grouped by mat[r][c], keys ascending
rowMax = [0] * m
colMax = [0] * n
ans = 0
for value in ascending keys:
    group = groups[value]
    dp = []
    for (r, c) in group:
        dp[r, c] = 1 + max(rowMax[r], colMax[c])
        ans = max(ans, dp[r, c])
    for (r, c) in group:
        rowMax[r] = max(rowMax[r], dp[r, c])
        colMax[c] = max(colMax[c], dp[r, c])
return ans
```

Invariant: after processing every value below `v`, `rowMax[r]` is the maximum length of a strictly increasing path ending at any cell in row `r`, and likewise `colMax[c]` for columns. For a cell of value `v`, every predecessor has a smaller value and lies in its row or column, so `1 + max(rowMax[r], colMax[c])` is exactly the best path ending there; equal-valued cells cannot be predecessors because the updates for `v` are deferred until the whole group is computed. Induction over the sorted values establishes the invariant, and `ans` is the maximum over all cells.

## Complexity

- **Time:** $O(mn \log(mn))$ for sorting the cells (linear with value buckets), plus $O(mn)$ for the DP.
- **Space:** $O(mn)$ for the grouped cells and the per-cell values.

## Edge cases

- All cells equal: answer 1, since no strict move exists.
- Single cell: answer 1.
- One row: the answer is the longest strictly increasing subsequence along it, because moves may jump any distance.
- Negative values: the ordering handles them, no special case.
- Duplicates in the same row and column: deferred updates keep them from chaining into each other.
- A value appearing many times: update order within the group is irrelevant because every cell uses the pre-group maxima.
