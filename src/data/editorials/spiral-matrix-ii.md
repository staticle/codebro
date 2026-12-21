Fill an `n x n` matrix with `1..n^2` in clockwise spiral order: right along the top, down the right side, left along the bottom, up the left side, then inward. The size is at most 20, so the matrix itself is tiny; the only real difficulty is knowing when to turn. Two naive traps: computing each ring's bounds by formula (error-prone for odd `n` and thin inner rings), and walking with a fixed step count without checking whether the next cell is already filled, which overwrites values on the inner turns.

## Approach

The reference simulates the walk with a direction table and a single occupancy check:

- `dirs = (0, 1, 0, -1, 0)` encodes the four directions as `(row delta, column delta)` pairs: right `(0,1)`, down `(1,0)`, left `(0,-1)`, up `(-1,0)`. Consecutive entries share the `0`, so direction `k` uses `dirs[k]` and `dirs[k+1]`.
- Keep `i, j` as the current cell and `k` as the direction index, starting at `0` (right).
- For `v` from `1` to `n*n`: write `v` at `ans[i][j]`, tentatively compute the next cell `(x, y)`. If it leaves the grid or `ans[x][y]` is non-zero, advance `k = (k + 1) % 4`. Then step to the (possibly recomputed) next cell.

```text
ans = n x n matrix of zeros
dirs = (0, 1, 0, -1, 0)
i = j = k = 0

for v in 1 .. n*n:
    ans[i][j] = v
    x = i + dirs[k]
    y = j + dirs[k + 1]
    if x < 0 or x >= n or y < 0 or y >= n or ans[x][y] != 0:
        k = (k + 1) % 4
    i = i + dirs[k]
    j = j + dirs[k + 1]

return ans
```

The check happens after writing, so the current cell never blocks itself; only previously written cells and the border do. At the last value the walk steps to a cell that is either outside or filled, but the loop ends immediately, so the invalid position is never used.

Invariant: after writing value `v`, the filled cells are exactly the first `v` positions of the clockwise spiral, and `(i, j)` is the next position of that spiral. The direction table cycles in clockwise order, so when the straight step is blocked the correct move is always a single right turn - in a spiral the path never needs to turn twice at once, and the border or a filled cell marks exactly the corner. Since every step writes one new value into an empty cell, after `n*n` iterations every cell is filled exactly once with the values `1..n^2` in spiral order.

## Complexity

- **Time:** `O(n^2)` - one constant-time step per cell.
- **Space:** `O(n^2)` for the returned matrix (the output itself); `O(1)` auxiliary.

## Edge cases

- `n = 1`: returns `[[1]]`.
- `n = 2`: `[[1,2],[4,3]]` - the turn happens on the very first ring's inner edge.
- Odd `n`: the spiral ends in the exact center cell; the final turn is harmless because the loop is over.
- Even `n`: the last cell is adjacent to the start, already filled, so the turn is taken before the final step but no write follows.
