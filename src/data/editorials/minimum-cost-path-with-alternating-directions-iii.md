Walk a grid from `(0, 0)` to `(m - 1, n - 1)` where entering a cell costs `(i + 1) * (j + 1)`, and every action - a move or a wait - must follow a parity rule: odd-numbered actions move right or down, even-numbered actions move left or up. Violating the rule (or waiting) costs the penalty of the cell you act from. The grid holds up to `10^5` cells, so per-cell work must stay constant-factor. A plain Dijkstra over cells is the trap: it forgets the action parity that decides which moves are free, and a DP over action count is unbounded because waits stretch any path arbitrarily.

## The key observation

The cost of an action depends only on the current cell, the destination, and the parity class of the action. Right/down moves belong to class 1, left/up moves to class 0, and the required class alternates with every action. So the state is `(cell, required class)` - two layers per cell - reducing the problem to shortest paths on that layered graph.

## Approach

- Run Dijkstra over states `(i, j, k)` where `k` is the direction class the next action must use. Start at `(0, 0, 1)` with cost `1` (the entrance of `(0, 0)`; the first action is odd).
- From a popped state with penalty `p = penalty[i][j]`, relax a wait: stay at `(i, j)`, class `k ^ 1`, cost `d + p`.
- Relax each move: to `(x, y)` with class `k ^ 1`, cost `d + (x + 1) * (y + 1)`, plus `p` when the move's class differs from `k` (a violation, paid from the source cell).
- Return `d` the first time a state at `(m - 1, n - 1)` is popped.

```text
dist[i][j][k] = INF for all states; dist[0][0][1] = 1
pq = [(1, 0, 0, 1)]
class(dir): right/down -> 1, left/up -> 0
while pq not empty:
    d, i, j, k = pq.pop_min()
    if (i, j) == (m - 1, n - 1): return d
    if d > dist[i][j][k]: continue
    p = penalty[i][j]
    relax (i, j, k ^ 1) with d + p                    # wait
    for each direction dir, neighbor (x, y):
        if in bounds:
            c = d + (x + 1) * (y + 1) + (class(dir) != k ? p : 0)
            relax (x, y, k ^ 1) with c
```

Every edge weight is positive - entrance costs are at least `1` - so Dijkstra pops states in non-decreasing cost, and `dist[i][j][k]` is the cheapest way to stand on `(i, j)` owing an action of class `k`. Every legal playthrough is a path in this graph with the same cost, and every path is a legal playthrough because the class flips after each action, wait included. Hence the first goal pop is optimal. Waits are always available, so the goal is always reachable.

## Complexity

- **Time:** `O(m n log(m n))` - at most `2 m n` states, each with at most five relaxations.
- **Space:** `O(m n)` for the distance table and queue.

## Edge cases

- `m * n = 2`: one legal move (or a wait plus a move) reaches the goal.
- One-row or one-column grids: the missing direction class is covered by waits.
- All-zero penalties: violations are free, and the answer collapses to plain right/down Dijkstra.
- Costs reach roughly `4 * 10^10` on long detours, so sums need 64-bit integers.
- The start cell is paid for up front; the goal is never the start since `m * n >= 2`.