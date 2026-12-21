You are given an `m x n` grid and `k` queries. For a query `q` you start at the top-left cell; while the current cell's value is strictly less than `q` you score that cell (the first time you visit it) and may step to any 4-neighbor, and as soon as the current cell is not below `q` the process stops. Revisiting cells is allowed and moving is free, so the best you can do for a threshold is collect every cell reachable from the start through cells whose value is below `q` - there is never a reason to leave a reachable cell unvisited. Running a fresh BFS per query costs `O(k * m * n)`, far too much when `k = 10^4` and `m * n = 10^5`.

## The key observation

The reachable set only grows as the threshold grows. A cell reachable for query `q` is reachable for every larger query, and the set for `q` is exactly the component of the start in the subgraph of cells with value `< q`. So sort the queries ascending and expand one shared frontier once, remembering the count at each query's original index.

## Approach

The reference seeds a min-heap with the start cell `(grid[0][0], 0, 0)` marked visited, then processes queries in ascending order:

1. While the heap's minimum value is strictly below the current query, pop that cell and increment the score.
2. For each unvisited 4-neighbor of a popped cell, mark it visited and push it with its grid value.
3. After the expansion, store the score at the query's original index.

```text
ans = array of k zeros
qs = queries paired with their indices, sorted by value ascending
heap = [(grid[0][0], 0, 0)]
visited[0][0] = true
count = 0
for (v, idx) in qs:
    while heap is not empty and heap.min.value < v:
        (val, r, c) = pop(heap)
        count += 1
        for (nr, nc) in 4-neighbors(r, c):
            if in bounds and not visited[nr][nc]:
                visited[nr][nc] = true
                push(heap, (grid[nr][nc], nr, nc))
    ans[idx] = count
return ans
```

The invariant before handling query `q` is that `count` equals the number of cells reachable from the start using only cells with value `< q`, and the heap holds exactly the unvisited frontier of that region, each cell once. The base case holds because cells at or above the start's value are never entered. Raising the threshold only admits more cells, and the pop/push rule admits a cell exactly when it is an unvisited neighbor of an admitted cell - which is precisely reachability. The visited marks prevent duplicates, and since thresholds never decrease, a popped cell is never needed again. The start is counted only when its own value is below `q`, matching the strict inequality.

## Complexity

- **Time:** `O(m * n * log(m * n) + k * log k)` - each cell is pushed and popped once, plus sorting the queries.
- **Space:** `O(m * n + k)` for the heap, the visited matrix and the answer.

## Edge cases

- A query at or below `grid[0][0]` scores nothing, since the comparison is strict.
- A cell whose value equals the query is not entered and not counted.
- Duplicate queries each get the same count through their original indices.
- Cells walled off behind values `>= q` are never pushed.
- `k = 1` still works; the heap expansion is simply done once.
- The output order follows the input query order, not the sorted order.
