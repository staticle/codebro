A grid contains your start `S`, destination `D`, stone walls `X`, and flooded sources `*`. Each second water spreads to adjacent empty cells, and you may move one cell; you drown if water reaches a cell in the same second you enter it. Return the minimum time to `D`, or `-1`. With a $100 \times 100$ grid, the trap is approximating flood times with Manhattan distance to the nearest `*` - walls block water - or greedily walking toward `D` through a corridor that floods ahead of you.

## The key observation

Flood times are exact per-cell data: one multi-source BFS from all `*` computes when each cell first floods, respecting walls. The destination and stone cells never flood. The trip is then a second BFS in time, where a cell is enterable at second $t+1$ only if its flood time is strictly greater than $t+1$.

## Approach

Run the flood BFS first, then the traveler BFS level by level, returning the level when `D` is dequeued.

```text
flood = infinity grid; q = all '*'
t = 0
while q not empty:
    for each cell in the current level:
        flood[cell] = t
        for neighbor in bounds, unseen, land in {'.', 'S'}:
            mark seen; q.push(neighbor)
    t += 1

q = [S]; seen = {S}; t = 0
while q not empty:
    for each cell in the current level:
        if cell == D: return t
        for neighbor in bounds, unseen, land in {'.', 'D'}:
            if flood[neighbor] > t + 1:
                mark seen; q.push(neighbor)
    t += 1
return -1
```

The flood BFS gives earliest flooding times by the standard level argument. For the traveler, the invariant is that the queue at level $t$ holds exactly the cells reachable at second $t$ without drowning, given the visited pruning. The strict inequality `flood > t + 1` rejects a cell flooding at the same second as arrival, as required. Waiting is never useful because the flood only expands, so skipping it loses no solution. The first time `D` is reached is therefore the minimum.

## Complexity

- **Time:** $O(nm)$ - each cell is visited once per BFS.
- **Space:** $O(nm)$ for flood times and visited arrays.

## Edge cases

- No `*`: flood times stay infinite and this becomes a shortest path.
- `D` adjacent to `S`: answer $1$.
- `D` walled off by `X`: `-1`.
- Stone cells block water, creating permanently safe pockets.
- Arriving exactly when a cell floods is forbidden, hence the strict `>`.
- `S` may itself flood later; you are there at time $0$, so it does not matter.
- The destination never floods, so reaching it always ends the search.
