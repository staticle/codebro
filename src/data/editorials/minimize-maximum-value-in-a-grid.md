Replace each cell of a matrix of distinct positive integers by a positive integer, preserving the relative order inside every row and every column, and make the largest replacement as small as possible. Ranking values per row and per column separately is the trap: a cell belongs to both, and the two rankings disagree. The constraint is local, so the answer can be built cell by cell in increasing order of the original values.

## The key observation

Consider cells from smallest to largest. When a cell is reached, every smaller cell in its row and column has already been assigned. The replacement must be larger than each of them, so the smallest legal value is $1 + \max(\text{row max}, \text{col max})$ - and using exactly that value never blocks anything larger, because later cells only need to exceed it.

## Approach

Flatten the cells into `(value, row, col)` tuples and sort them. Keep `row_max[r]` and `col_max[c]` - the largest replacement assigned so far in each row and column - initially 0. For each cell in sorted order, assign `max(row_max[r], col_max[c]) + 1`, then update both arrays with the assigned value.

```text
nums = [(grid[i][j], i, j) for all i, j]
nums.sort()
row_max = [0] * m
col_max = [0] * n
ans = [[0] * n for _ in range(m)]
for (_, i, j) in nums:
    ans[i][j] = max(row_max[i], col_max[j]) + 1
    row_max[i] = col_max[j] = ans[i][j]
return ans
```

The assignment is valid: for two cells in the same row with original values $v_1 < v_2$, the second is processed later, so its row maximum is already at least the first cell's assigned value and it gets a strictly larger number; the same holds for columns. It is also optimal pointwise: in any valid replacement a cell must exceed every smaller cell in its row and column, so by induction over the sorted order its value is at least `max(row_max, col_max) + 1`, exactly what the greedy assigns. Since the greedy is no larger than any valid assignment at every cell, its maximum is minimal.

## Complexity

- **Time:** $O(mn \log(mn))$ - dominated by sorting the cells.
- **Space:** $O(mn)$ for the tuples and the output.

## Edge cases

- A $1 \times 1$ grid becomes `[[1]]`.
- A single row or column becomes a ranking `1, 2, 3, ...` in value order.
- Ties cannot occur - the values are distinct - so no tie-breaking is needed.
- Only the order of values matters; magnitudes up to $10^9$ are irrelevant.
- Any valid answer is accepted, and the greedy produces one deterministically.
