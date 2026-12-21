The grid is `3 x 3` with exactly 9 stones, so "one stone in each cell" means every cell is non-empty - the counts then add up to exactly one per cell. A move shifts a single stone to a side-adjacent cell. The naive trap is matching each extra stone to the nearest empty cell greedily: assignments interact, and a locally short move can steal a cell another stone needed. Since stones are indistinguishable, the whole configuration is the state, and there are few enough configurations to search them all.

## The key observation

Only the counts per cell matter. Distributing 9 stones over 9 cells gives `C(17, 8) = 24310` states, and each legal move is an edge between states. Breadth-first search from the initial configuration therefore finds the minimum number of moves to any state where every cell is non-empty. A move into a cell that already holds two or more stones can be skipped: that stone would have to leave again, and the departure can be commuted before the arrival - the cell has a spare stone either way - so such a move is never needed on a shortest path.

## Approach

Queue the initial grid as a tuple of tuples, with a visited set and a layer counter. Pop a whole layer, check whether any state has all cells non-empty, and otherwise expand every cell holding more than one stone into each in-bounds 4-neighbour holding fewer than two stones. Increment the counter after each layer.

```text
q = [initial grid], vis = {initial}, moves = 0
while q:
    for each state in the current layer:
        if every cell of state >= 1: return moves
        for each cell (i, j) with state[i][j] > 1:
            for each 4-neighbour (x, y) in bounds with state[x][y] < 2:
                nxt = state with one stone moved (i, j) -> (x, y)
                if nxt not in vis:
                    vis.add(nxt); q.push(nxt)
    moves += 1
```

Each BFS edge is exactly one legal move, so a path of length `m` from the start to a goal is a sequence of `m` moves that spreads the stones. BFS visits states in non-decreasing distance, so the first goal reached is optimal. The pruning only discards moves that would make a stone transit through an already crowded cell; the same final counts are reachable with the departure done first, so no optimum is lost.

## Complexity

- **Time:** `O(S * 36)` where `S <= 24310` states and each state has at most 9 cells times 4 neighbours.
- **Space:** `O(S)` for the queue and visited set.

## Edge cases

- Already one stone per cell: the start state is a goal, answer 0.
- All nine stones in one cell: the search spreads them, with corner targets costing Manhattan distance each.
- Several empty cells and several surplus cells: assignments matter, which is why the search explores configurations rather than committing greedily.
- A cell may hold up to 9 stones; states are never modified in place, a fresh tuple is built per move.
- The grid is connected, so a goal state is always reachable and the loop always terminates.
