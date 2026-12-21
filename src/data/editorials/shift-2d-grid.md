We must shift every element of an $m \times n$ grid $k$ times, where one shift moves each element one position to the right in row-major order, wrapping from the end of a row to the start of the next and from the bottom-right corner back to the top-left. The answer is the resulting grid. The naive trap is materializing one shift at a time - copying the whole grid $k$ times - which is $O(k\,mn)$ and easy to get wrong at row boundaries. Reading the grid as one flat circular array removes the boundaries entirely.

## Approach

Give each cell its row-major index $t = i \cdot n + j$. One shift sends index $t$ to $t + 1$ modulo $mn$; $k$ shifts send it to $(t + k) \bmod mn$. So for every source cell, compute the destination index once and convert it back with `divmod(idx, n)`:

1. Allocate an answer grid of the same shape.
2. For each `(i, j)` with value `v`, compute `idx = (i * n + j + k) % (m * n)`, then `x = idx // n`, `y = idx % n`.
3. Write `v` into `ans[x][y]`.

```text
m, n = dimensions of grid
ans = m x n zeros
for i in 0..m-1:
    for j in 0..n-1:
        idx = (i * n + j + k) % (m * n)
        ans[idx // n][idx % n] = grid[i][j]
return ans
```

The mapping $t \mapsto (t + k) \bmod mn$ is a permutation of the $mn$ indices, so every destination is written exactly once and nothing is lost or duplicated. By induction, applying the one-step shift $k$ times is the same as adding $k$ modulo $mn$: one step is exactly $+1$ with wraparound, and wraparound in a circular array is modular addition. Hence the computed grid equals the grid after $k$ shifts.

## Complexity

- **Time:** $O(mn)$ - one constant-time computation per cell, regardless of $k$.
- **Space:** $O(mn)$ - the output grid (the input could be shifted in place, but the reference allocates a new one).

## Edge cases

- `k = 0`: every cell maps to itself, returning a copy of the grid.
- `k` a multiple of $mn$: the grid is unchanged, as in the third example where `k = 9` and $mn = 9$.
- `k > mn` (possible since `k` can exceed a small grid): the modulo handles it.
- A single row: shifting wraps along the row.
- A single column: elements move down one row per step and wrap to the top.
- Negative grid values: irrelevant, cells are only moved.
- Non-square grids: `idx // n` and `idx % n` use the row width `n`, not `m`.
