`n` rooks on an `n x n` board must end with exactly one rook per row and per column, moving one cell at a time. Minimize the total moves. With `n <= 500`, assignments are `n!` - the trap is treating rows and columns as coupled, or matching rooks to target cells by brute force.

## The key observation

A move changes one coordinate by one, so the total cost is (row moves) + (column moves), and the two are independent: any row assignment can be combined with any column assignment. For one axis the problem is: assign `n` rooks to the `n` distinct lines minimizing `sum |p_i - assigned_i|`. On a line the optimal assignment matches sorted positions to sorted lines - the exchange argument: if `p1 <= p2` are assigned to `a > b`, swapping never increases the cost, since `|p1 - b| + |p2 - a| <= |p1 - a| + |p2 - b|`.

## Approach

Sort the rooks by `x` and add `|x_i - i|`; then sort by `y` and add `|y_j - j|`.

```text
sort rooks by x
ans = 0
for i in 0 .. n-1: ans += |rooks[i][0] - i|
sort rooks by y
for j in 0 .. n-1: ans += |rooks[j][1] - j|
return ans
```

Any peaceful final board induces a bijection from rooks to rows and one to columns, and its move count is at least the row cost of that bijection plus the column cost - each move changes exactly one coordinate, so the two sums are lower bounds that add. The sorted matching attains the minimum on each axis by the exchange argument repeated until the assignment is sorted. The two axis-optimal assignments can be realized together because they assign distinct rows and distinct columns, hence distinct cells. The "never two rooks in a cell" rule does not raise the cost: rooks can be moved one at a time, routing each through free cells to its free target cell.

## Complexity

- **Time:** `O(n log n)` - two sorts.
- **Space:** `O(1)` algorithmic extra space (sorting may use `O(n)` scratch internally).

## Edge cases

- `n = 1`: one rook, already peaceful, 0 moves.
- Already one rook per row and column: answer 0.
- Several rooks sharing a row or column: the sorted matching spreads them out.
- Rooks given in arbitrary order: sorting handles it.
- Maximum answer: each coordinate differs by at most `n-1`, so at most `2n(n-1) = 499000` for `n = 500` - fits 32 bits.
