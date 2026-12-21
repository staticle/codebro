We have a 2x3 sliding puzzle with tiles `1..5` and a blank `0`, and we want the fewest moves to reach `[[1,2,3],[4,5,0]]`, or `-1` if it is unreachable. The board has only $6! = 720$ arrangements, so the constraint that matters is that the search space is tiny; the naive trap is depth-first search without a visited set, which can loop forever, or a greedy heuristic that moves each tile toward its goal position and gets stuck in local minima.

## The key observation

Every move is reversible and has unit cost, so breadth-first search from the start finds the shortest solution, and the first time the target is dequeued (or generated) its depth is minimal. Encoding the board as a six-character string makes states cheap to hash and compare.

## Approach

- Flatten the board row-major into a string such as `"412503"`; the target is `"123450"`.
- If the start equals the target, return 0.
- Put the start in a queue and a visited set, with `ans = 0`.
- Process the queue level by level: increment `ans`, then handle every state in the current level.
- For each state, locate the `0`, convert its index to `(row, col)`, and try the four neighbours inside the 2x3 grid.
- Swapping `0` with a neighbour gives a next state; if it is the target return `ans`, otherwise enqueue it if unseen.
- If the queue empties without reaching the target, return `-1`.

```text
start = flatten(board); target = "123450"
if start == target: return 0
vis = {start}; q = [start]; ans = 0
while q is not empty:
    ans += 1
    for each state x in the current level:
        for each neighbour swap y of x:
            if y == target: return ans
            if y not in vis:
                vis.add(y); q.push(y)
return -1
```

BFS explores states in nondecreasing distance from the start, so the first encounter of the target is at the minimum number of moves. The visited set is sound because the graph is unweighted and undirected: once a state is reached at distance `d`, no later path can reach it more cheaply. If the target is never reached, its connected component is disjoint from the start's, which is exactly the definition of impossible. The puzzle graph has two components distinguished by permutation parity, so `-1` is a real outcome, not just a safety net.

## Complexity

- **Time:** `O(720 * 4)` - at most 720 states, each with at most 4 neighbours; constant for the fixed 2x3 board.
- **Space:** `O(720)` for the visited set and queue.

## Edge cases

- Already solved: returns 0 before the search starts.
- Unsolvable parity, e.g. `[[1,2,3],[5,4,0]]`: queue drains, returns `-1`.
- One move away, e.g. `[[1,2,3],[4,0,5]]`: returns 1.
- The blank in a corner has only two neighbours; bounds checks handle that.
- The board values are guaranteed unique, so the string encoding is lossless.
