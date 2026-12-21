Given a binary tree, produce an `m x n` string matrix that draws it: `m` is the height plus one, `n` is `2^(height+1) - 1`, the root sits in the middle of the top row, and each child is offset from its parent by half of the remaining horizontal span. The depth bound (at most 10) is what matters: the matrix is exponential in height, but bounded here to at most `10 x 1023` cells, so materializing it is fine. The naive traps are recomputing each node's column by walking back to the root and composing offsets, and doing a BFS with padded strings; both redo work and tend to get the halving wrong. Compute the height once, then a single DFS carrying `(row, col)` places every node exactly.

## Approach

1. `height(u)` counts edges: null is `-1`, a leaf is `0`, otherwise `1 + max(height(left), height(right))`.
2. With `h = height(root)`, allocate `m = h + 1` rows and `n = 2^(h+1) - 1` columns, filled with `""`.
3. Place the root at row `0`, column `(n - 1) / 2`, which is `2^h - 1`.
4. `dfs(u, r, c)` writes `u.val` at `res[r][c]`, then recurses left at `(r + 1, c - 2^(h-r-1))` and right at `(r + 1, c + 2^(h-r-1))`; null stops.
5. Convert each row to a list of strings.

```text
height(u):
    if u == null: return -1
    return 1 + max(height(u.left), height(u.right))

h = height(root)
m = h + 1
n = 2^(h + 1) - 1
res = m x n matrix filled with ""

dfs(u, r, c):
    if u == null: return
    res[r][c] = str(u.val)
    step = 2^(h - r - 1)
    dfs(u.left,  r + 1, c - step)
    dfs(u.right, r + 1, c + step)

dfs(root, 0, (n - 1) / 2)
return res
```

Invariant: at depth `r`, a node placed at column `c` is the center of a notional column span of width `2^(h-r+1) - 1`, and its children are the centers of the two halves. For the root, `r = 0`, the span is all `n` columns and its center is `2^h - 1`, as placed. If the claim holds at `(r, c)`, the left half ends at `c - 1`, so its center is `c - 2^(h-r-1)`, and the right half starts at `c + 1` with center `c + 2^(h-r-1)` - exactly the offsets used. Spans of different nodes are disjoint, so no cell is written twice, and every node occupies the cell the statement's layout rules assign to it. Rows without nodes stay `""`, which is the required filler.

## Complexity

- **Time:** `O(nodes)` for the height pass and `O(nodes)` for the placement DFS, plus `O(m * n)` to allocate and fill the matrix - with `h <= 9`, at most `10 * 1023` cells.
- **Space:** `O(m * n)` for the returned matrix (the required output) and `O(h)` for the recursion stack.

## Edge cases

- Single node: `h = 0`, so the answer is `[["val"]]`.
- A left-only chain: every node sits at `c - step`, and the right side of the matrix stays empty.
- Negative values: the value is formatted as a string, sign included.
- A full tree: every row is densely filled and the offsets are exact powers of two.
- The empty tree is excluded by the constraints, but `height(null) = -1` would give zero rows, which the caller never requests.
