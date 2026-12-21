Given `n`, return a `2^n x 2^n` grid containing each of `0 .. 2^(2n) - 1` exactly once such that every quadrant is itself special and the quadrants are totally ordered: everything in the top-right is smaller than everything in the bottom-right, then bottom-left, then top-left. `n` is at most 10. The trap is trying to construct the grid by search or by sorting values afterwards; the ordering constraints already define the construction recursively.

## Approach

Fill the grid with a global counter that only increases, visiting quadrants in the required order: top-right, bottom-right, bottom-left, top-left. The recursive call `dfs(x, y, k)` fills the `k x k` square whose top-right corner is `(x, y)` - row `x`, column `y`. For `k = 1` it writes the counter and increments it. Otherwise it splits into four `k/2` squares and recurses in that order. The root call is `dfs(0, m - 1, m)` with `m = 2^n`.

```text
val = 0
dfs(x, y, k):
    if k == 1:
        grid[x][y] = val
        val += 1
        return
    h = k / 2
    dfs(x, y, h)         # top-right
    dfs(x + h, y, h)     # bottom-right
    dfs(x + h, y - h, h) # bottom-left
    dfs(x, y - h, h)     # top-left
dfs(0, m - 1, m)
```

Invariant: each call receives the next contiguous block of values, of size `k^2`, and places the smallest quarter in the top-right, the next in the bottom-right, then bottom-left, then top-left. By induction each quadrant is special, and because the blocks are contiguous and increasing, every value in an earlier quadrant is strictly smaller than every value in a later one - exactly the four ordering conditions. All values `0 .. 2^(2n) - 1` are used once because the counter runs from 0 to `m^2 - 1` and each cell is written exactly once.

## Complexity

- **Time:** `O(4^n)` - one write per cell, and the recursion tree has `4^n` leaves.
- **Space:** `O(4^n)` for the output plus `O(n)` recursion depth.

## Edge cases

- `n = 0`: a 1x1 grid `[[0]]`; the root call hits the base case.
- `n = 1`: produces `[[3,0],[2,1]]`.
- `n = 10`: 1024x1024, about a million cells, with recursion depth only 10.
- Coordinates: `y` is the right column of the square, so the left quadrants sit at `y - h`; swapping rows and columns would mirror the grid.
