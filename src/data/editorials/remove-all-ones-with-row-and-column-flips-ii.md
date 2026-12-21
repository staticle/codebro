You are given a binary grid and may pick any cell `(i, j)` that currently holds a 1, clearing all of row `i` and all of column `j` in one operation. Return the minimum number of operations that clears every 1. The grid holds at most 15 cells in total (`m * n <= 15`), which is the constraint that matters: an operation touches whole lines, so what remains after each move is a whole board. Greedy choices fail - clearing the row with the most ones can destroy a column another move needed - and the number of operation orders is enormous even for 15 cells. The right response is to treat the board itself as the state and search it.

## The key observation

Every cell fits in one bit, so the entire board is a 15-bit integer. There are at most `2^15 = 32768` distinct boards, and each operation only turns bits off, never on. The problem is therefore an unweighted shortest-path search on a graph of at most 32768 nodes: breadth-first search from the initial mask finds the minimum the first time it reaches zero.

## Approach

- Encode the initial grid as a mask: bit `i * n + j` is set when `grid[i][j] == 1`.
- BFS by layers with a visited set of masks.
- For each mask in the current layer, if it is 0, return the layer index.
- Otherwise, for every cell `(i, j)` that was 1 in the original grid, build `next` by clearing every bit of row `i` and column `j`, and enqueue it if unseen.
- If the queue drains, return -1.

Anchoring on cells that were originally 1 loses nothing: a legal anchor is always such a cell, and a cell cleared since lies in a row or column an earlier operation emptied, so its operation would only clear the other line - where any remaining 1 is a legal anchor clearing at least as much.

```text
state = mask of all cells that are 1
queue = [state]; seen = {state}; depth = 0
while queue is not empty:
    for state in the current layer:
        if state == 0: return depth
        for each (i, j) with grid[i][j] == 1:
            next = state
            clear all bits of row i in next
            clear all bits of column j in next
            if next not in seen:
                seen.add(next); enqueue next
    depth += 1
return -1
```

The invariant is that after layer `d`, the queue holds exactly the boards reachable in `d + 1` operations and no board is reachable in fewer. Each enqueued board comes from one real operation on a board at distance `d`, so its distance is at most `d + 1`; conversely every board at distance `d + 1` has a predecessor at distance `d` and is enqueued. The first 0 popped is therefore at minimum distance.

## Complexity

- **Time:** `O(2^(m*n) * m * n * (m + n))` - at most 32768 boards, each trying up to `m*n` anchors, each clearing a row and a column.
- **Space:** `O(2^(m*n))` for the visited set and queue.

## Edge cases

- All zeros: the initial mask is 0, returned at depth 0.
- A single 1: one operation, returns 1.
- A diagonal of ones: each operation clears one row and one column, so the answer is the number of ones.
- Full 3x3 grid: two operations suffice (a corner, then the opposite corner); BFS finds it.
