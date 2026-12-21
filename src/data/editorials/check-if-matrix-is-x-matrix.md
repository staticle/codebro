Decide whether a square matrix is an X-Matrix: every cell on the two main diagonals must be non-zero, and every other cell must be zero. With `n` up to 100 there are at most 10^4 cells, so a direct scan is both fast enough and the clearest formulation. The usual mistakes are checking only one diagonal, or treating the center of an odd-sized matrix as a special case - it lies on both diagonals, but the condition there is the same (non-zero), so no special case is actually needed.

## Approach

- For each cell `(i, j)`, decide membership with `onX = (i == j) or (i + j == n - 1)`.
- If `onX`, fail when `grid[i][j] == 0`.
- Otherwise fail when `grid[i][j] != 0`.
- Return true if no cell failed.

```text
n = len(grid)
for i in 0..n-1:
    for j in 0..n-1:
        if i == j or i + j == n - 1:
            if grid[i][j] == 0: return false
        else if grid[i][j] != 0:
            return false
return true
```

The predicate `i == j or i + j == n - 1` is exactly the union of the two diagonals, so the branches partition all cells into diagonal and non-diagonal. The scan therefore checks both defining conditions on every cell. If it returns true, conditions 1 and 2 hold everywhere; if it returns false, the offending cell is a concrete witness that one of them fails. Early exit is safe because a single violation is enough to decide the answer.

## Complexity

- **Time:** `O(n^2)` - one constant-time check per cell.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Odd `n`: the center cell satisfies both diagonal tests; it only needs to be non-zero.
- A zero on a diagonal, including a corner, makes the answer false.
- A non-zero off-diagonal cell makes the answer false.
- `n = 3` is the smallest allowed size; the logic does not depend on the size.
- An all-zero matrix fails immediately at the first corner.
- A matrix that is all non-zero fails at the first off-diagonal cell.
