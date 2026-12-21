Given a `rows x cols` grid and a start cell `(rStart, cStart)` facing east, walk clockwise in a spiral with side lengths `1, 1, 2, 2, 3, 3, ...` and record every grid cell in the order the walk first visits it. The walk may leave the grid and come back later, so positions outside the boundary are still consumed. With `rows, cols <= 100` the grid has at most 10^4 cells, and the trap is trying to keep the walk inside the grid or stopping as soon as it steps out - both miss cells the spiral reaches after swinging outside.

## The key observation

The spiral path does not depend on the grid at all. Starting at the start cell, directions cycle east, south, west, north, and run lengths are `1, 1, 2, 2, 3, 3, ...` - each length used twice. The grid only decides which generated positions are recorded. So generate the unbounded spiral lazily and stop once `rows * cols` positions have been recorded.

## Approach

- Record `(rStart, cStart)`; return immediately if the grid is a single cell.
- Set `k = 1` and repeat:
  - Walk east `k` steps, south `k`, west `k + 1`, north `k + 1`.
  - Move one cell at a time; whenever the position is inside the grid, append it and return once the count reaches `rows * cols`.
  - Increment `k` by `2`.

```text
ans = [(rStart, cStart)]
if rows * cols == 1: return ans
k = 1
loop:
    for (dr, dc, steps) in [(0, 1, k), (1, 0, k), (0, -1, k + 1), (-1, 0, k + 1)]:
        repeat steps times:
            r += dr; c += dc
            if 0 <= r < rows and 0 <= c < cols:
                ans.append((r, c))
                if len(ans) == rows * cols: return ans
    k += 2
```

The legs trace exactly the clockwise square spiral: after the first two legs the radius grows, and each side length is used for two consecutive legs. Since every spiral position is generated in order and exactly those inside the grid are appended, the output is the visit order. The loop terminates because the spiral eventually sweeps a square containing the whole grid, so all `rows * cols` cells are recorded; stopping only on a recorded cell means a later re-entry is never cut off.

## Complexity

- **Time:** `O(max(rows, cols)^2)` - the walk must sweep a square large enough to contain the grid, and each step is constant work. This is at most about 4 * 10^4 steps at the limits.
- **Space:** `O(rows * cols)` for the answer; the walk itself uses constant extra state.

## Edge cases

- `1 x 1` grid: the start is the only cell and is returned immediately.
- A single row or column: most of the spiral lies outside; only the line is recorded, in spiral order.
- Start in a corner: the first legs leave the grid almost immediately.
- Start in the middle: nearby cells are recorded early and the far corner last.
- Never stop at the boundary - the walk leaves and returns.
