A ball rolls in straight lines through empty cells and stops only against a wall, and we need the shortest total distance for it to stop on the destination; passing over the destination does not count. The maze is at most $100 \times 100$, with walls around the border. Two naive traps: running ordinary BFS and counting moves (each move is a full roll, not one cell), and marking a cell visited the first time it is reached - a longer roll may arrive there later with a shorter distance, so a first-visit check loses the optimum.

## Approach

Run a queue-based shortest-path relaxation over stopping cells:

- `dist` is filled with infinity and `dist[start] = 0`; enqueue the start.
- Pop a cell, and for each of the four directions simulate the roll from it, starting the counter at `dist[i][j]`.
- While the next cell is inside the maze and empty, step and increment the counter.
- The roll ends at a stop cell `(x, y)`. If the new distance is smaller than `dist[x][y]`, store it and enqueue the cell.

When the queue empties, return `dist[destination]`, or `-1` if it is still infinite.

```text
dist = infinity, dist[start] = 0
q = [start]
while q:
    i, j = pop q
    for (a, b) in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        x, y, k = i, j, dist[i][j]
        while in bounds and maze[x + a][y + b] == 0:
            x += a; y += b; k += 1
        if k < dist[x][y]:
            dist[x][y] = k
            push q (x, y)
return -1 if dist[destination] is infinity else dist[destination]
```

Every stored distance is the length of a real rolling path, so `dist` is always an upper bound on the true shortest distance, and each update strictly decreases it, which guarantees termination. At the end no direction from any stopping cell can improve a distance. Take a shortest path to the destination and follow its stopping cells in order: when the predecessor of a cell was last processed, the roll along that path was simulated, so the successor's distance is at most the path's prefix length; inductively the destination's distance is at most the true optimum. Combined with the upper-bound property, they are equal. If the destination is never a stopping cell of any path, its distance stays infinite and the answer is `-1`.

## Complexity

- **Time:** $O(K \cdot (m + n))$ where $K$ is the number of queue pops - each pop simulates four rolls of up to $m + n$ cells. A cell is re-enqueued only when its distance strictly decreases, so in the worst case this is the $O(VE)$ bound of queue-based label-correcting shortest paths with $V = mn$ and $E = 4V$; the small grid keeps it fast.
- **Space:** $O(mn)$ for `dist` plus the queue.

## Edge cases

- Destination unreachable or never a stop: returns `-1`.
- The ball passes through the destination but no wall stops it there: that path does not update the answer.
- Destination adjacent to a wall in the roll direction: reachable.
- Start equal to destination: `dist` starts at `0` and is returned (the constraints exclude it, but the code is safe).
- A corridor with only one exit: the roll simply stops at the far wall.
- Walls at the border: the roll simulation always terminates.
