An `n x n` binary grid contains exactly two 4-connected islands of `1`s. Flipping a `0` to `1` builds a bridge; return the smallest number of flips needed to join the islands. With $n \le 100$ there can be thousands of cells, so trying subsets of water cells is out, and running a separate search from every cell of one island to every cell of the other is quadratic in the number of cells on top of the grid search - the naive trap.

## Approach

Pick one island and grow it outward across water until it touches the other.

1. Scan the grid for the first `1`. Run a DFS from it, marking every cell of that island (the references use `2`) and enqueueing all of them.
2. Run a multi-source BFS from that frontier, one layer at a time. For each popped cell, inspect its four neighbors:
3. If a neighbor is `1`, it belongs to the other island - return the current layer count `ans`.
4. If a neighbor is `0`, mark it `2` and enqueue it, so it is never revisited.
5. After a full layer is exhausted, increment `ans`.

```text
find first (i, j) with grid[i][j] == 1
dfs(i, j):                      # marks island as 2, fills queue q
    grid[i][j] = 2
    q.push((i, j))
    for each neighbor (x, y) with grid[x][y] == 1:
        dfs(x, y)

ans = 0
while true:
    repeat q.size() times:
        (i, j) = q.pop()
        for each in-bounds neighbor (x, y):
            if grid[x][y] == 1: return ans
            if grid[x][y] == 0:
                grid[x][y] = 2
                q.push((x, y))
    ans += 1
```

The marker `2` doubles as "belongs to the growing region", so cells enter the queue exactly once.

## Correctness

The BFS starts from every cell of the first island at distance 0. After `d` complete layers, the queue contains exactly the water cells reachable from that island by crossing at most `d` zeros, and `ans = d`. A water cell at layer `d` has a path to the island using `d` flipped cells, so when the BFS first sees a cell of the second island from layer `d`, a bridge of `d` flips exists. No smaller bridge exists, because any path using fewer flips would have brought the second island into an earlier layer. Since BFS is unweighted, the first contact is optimal.

## Complexity

- **Time:** `O(n^2)` - the DFS visits each island cell once, and the BFS enqueues each water cell at most once, inspecting four neighbors per cell.
- **Space:** `O(n^2)` - the queue can hold most of the grid, plus DFS recursion in the worst case.

## Edge cases

- Diagonal islands, e.g. `[[0,1],[1,0]]`: not connected orthogonally, so the answer is `1`.
- One island surrounding the other: a single ring of water gives answer `1`.
- Islands separated by a wide gap: BFS layers equal the number of water cells crossed.
- Exactly two islands are guaranteed, so the BFS always terminates by touching the second one.
- Marking at enqueue time prevents duplicate queue entries and exponential frontier growth.
