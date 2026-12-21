Robots and factories sit on the X-axis. Factory `j` at `position_j` can repair at most `limit_j` robots, a robot travels to whichever factory repairs it, and the total distance is minimized. Every robot is guaranteed repairable, and there are at most 100 robots and 100 factories. The naive trap is trying all assignments - exponential - or matching each robot to its nearest factory with spare capacity, which fails when a nearby factory's capacity is better spent on another robot.

## The key observation

Sort the robots and the factories by position. In an optimal plan, the robots repaired by one factory form a contiguous block of the sorted robots, and factories are used left to right without crossing. Indeed, for robots `a < b` and factories `f < g`, the uncrossing inequality `|a - g| + |b - f| >= |a - f| + |b - g|` says swapping the assignments never increases the cost. That reduces the problem to a DP over a robot index and a factory index.

## Approach

`dfs(i, j)` is the minimum distance to repair robots `i..` using factories `j..`, memoized:

- No robots left: `0`. No factories left with robots remaining: infinity.
- Option 1 - skip factory `j`: `dfs(i, j + 1)`.
- Option 2 - assign the next `k + 1` robots to factory `j`, for every `k` below `limit_j` and while robots remain. Accumulate `traveled` as the distances are added and take `min(traveled + dfs(i + k + 1, j + 1))`.

Both arrays are sorted first; the answer is `dfs(0, 0)`.

```text
sort(robot)
sort(factory by position)

dfs(i, j):                       # repair robots[i..] with factories[j..]
    if i == len(robot): return 0
    if j == len(factory): return infinity
    best = dfs(i, j + 1)          # use nothing at factory j
    traveled = 0
    for k in 0..factory[j].limit - 1:
        if i + k == len(robot): break
        traveled += abs(robot[i + k] - factory[j].position)
        best = min(best, traveled + dfs(i + k + 1, j + 1))
    return best

return dfs(0, 0)
```

By induction on `(i, j)`: any optimal plan for the suffix either assigns no robot to factory `j`, which the skip branch covers, or assigns some robots to it. By the contiguity property those are exactly `i, i + 1, ..., i + k` for some `k < limit_j`; the branch computes their exact distance and the recursive call handles the rest optimally. Every allowed `k` is tried, and the base cases are exact, so `dfs(0, 0)` is the minimum. Sorting does not change the answer because the exchange argument shows an uncrossed optimal plan exists.

## Complexity

- **Time:** `O(R * F * L)` - `R * F` states, each trying up to `L = max limit` robots.
- **Space:** `O(R * F)` for the memo table, plus `O(R + F)` recursion stack.

## Edge cases

- A robot already at a factory's position: distance `0`.
- A factory with `limit = 0`: only the skip branch is useful.
- Capacity beyond the robots left: the loop breaks at the end of the robots.
- Negative coordinates: `abs` handles them.
- One robot and one factory, or a single factory serving everyone.
- All factories on one side of all robots.
