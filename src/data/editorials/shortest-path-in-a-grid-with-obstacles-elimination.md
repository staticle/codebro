A grid of empty cells (`0`) and obstacles (`1`) is entered at the top-left and must be left at the bottom-right, moving in four directions, with at most `k` obstacles removable along the way. Return the minimum number of steps, or `-1` if the budget cannot bridge the obstacles. The naive trap is ordinary BFS over cells with a single visited set: the shortest route to a cell may waste eliminations, so discarding every later arrival at the same cell can throw away the only state that can afford the remaining obstacles. Without a visited set the search explodes exponentially; the state "cell plus eliminations left" is what distinguishes useful visits.

## The key observation

The state is `(row, column, remaining eliminations)`. Every move costs one step, so BFS over this state graph yields the minimum steps. There is also a shortcut: a monotone path from corner to corner has `m + n - 2` steps and visits `m + n - 1` cells including both free corners, so it crosses at most `m + n - 3` obstacles. If `k` is at least that, the answer is the Manhattan distance `m + n - 2` immediately.

## Approach

- If `k >= m + n - 3`, return `m + n - 2`.
- Start a queue with `(0, 0, k)` and a visited set containing that triple.
- Process the queue level by level, incrementing a step counter per level.
- For each popped state, look at its four neighbors inside the grid.
- If a neighbor is the destination, return the step counter.
- If it is empty and `(x, y, k)` is unseen, enqueue it with the same budget.
- If it is an obstacle, `k > 0`, and `(x, y, k - 1)` is unseen, enqueue it with the budget reduced by one.
- If the queue empties, return `-1`.

```text
if k >= m + n - 3: return m + n - 2
q = [(0, 0, k)]; seen = {(0, 0, k)}; steps = 0
while q not empty:
    steps += 1
    for each state (i, j, left) in the current level:
        for each neighbor (x, y):
            if (x, y) is the target: return steps
            if grid[x][y] == 0 and (x, y, left) unseen:
                push (x, y, left)
            if grid[x][y] == 1 and left > 0 and (x, y, left - 1) unseen:
                push (x, y, left - 1)
return -1
```

BFS on an unweighted graph visits states in non-decreasing distance, so the first time the destination is generated the step count is minimal. Marking a state visited when enqueued is safe because any later arrival at the identical state has at least as many steps and no more budget. The state includes the remaining budget, so a path that spent fewer eliminations is kept separately from one that spent more, which is precisely why the single-set BFS fails.

## Complexity

- **Time:** `O(m * n * k)` states, each expanding four neighbors; with `m, n <= 40` and `k <= m * n` this is manageable in practice.
- **Space:** `O(m * n * k)` for the visited set and queue.

## Edge cases

- `1 x 1` grid: the early exit returns `0`.
- `k` larger than needed: the Manhattan shortcut returns the lower bound immediately.
- Destination surrounded by obstacles with insufficient `k`: returns `-1`.
- A detour reaching a cell with more budget is explored even if the cell was seen with less.
- Both corners are guaranteed empty, so start and target never consume budget.
