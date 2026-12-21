A student walks a grid collecting all litter with limited energy; reset cells refill it, and walls block movement. BFS on positions alone is wrong - two visits to the same cell differ by remaining energy and by which litter is already collected - and greedily heading for the nearest litter can strand you without energy for the last one. With at most 10 litter cells, the whole state fits in a bitmask.

## The key observation

The future depends only on (cell, energy, set of litter still uncollected). There are at most `20 * 20 * 51 * 2^10` such states and every move costs exactly one, so a layered BFS returns the minimum number of moves. Litter is one bit per cell, cleared when stepped on; a reset cell simply sets the energy to full on arrival.

## Approach

- Number the litter cells and start the mask with all bits set.
- Enqueue (S, full energy, full mask) and mark it visited.
- Expand the queue in layers, one layer per move; when a popped state has mask 0, return the layer index.
- Skip states with energy 0 - no move is possible from them.
- For each non-wall neighbor, the next energy is full if it is `R`, else energy - 1, and the next mask clears the bit if it is `L`. Enqueue the state if unseen.
- If the BFS drains, return -1.

```text
mask0 = (1 << cnt) - 1
q = [(Sx, Sy, energy, mask0)]; visited = {that state}
moves = 0
while q not empty:
    for each state (i, j, e, mask) in q:
        if mask == 0: return moves
        if e <= 0: continue
        for (x, y) in neighbors(i, j) where classroom[x][y] != 'X':
            e2 = (classroom[x][y] == 'R') ? energy : e - 1
            m2 = mask
            if classroom[x][y] == 'L': m2 &= ~bit(x, y)
            if not visited(x, y, e2, m2): enqueue (x, y, e2, m2)
    moves += 1
return -1
```

Because BFS visits states in non-decreasing move count, the first state with an empty mask is reached in the fewest moves; any shorter solution would have produced an empty-mask state in an earlier layer. The state includes everything that influences future moves, so pruning duplicates never removes a better solution - two visits with the same (cell, energy, mask) are interchangeable. Reset cells can be revisited because the energy dimension distinguishes the visits.

## Complexity

- **Time:** `O(m * n * energy * 2^L)` states, each expanded into four moves, where L ≤ 10 is the litter count.
- **Space:** `O(m * n * energy * 2^L)` for the visited table and queue.

## Edge cases

- No litter: return 0 immediately.
- Litter behind walls: BFS never reaches it, returns -1.
- Energy exactly consumed: a state with energy 0 cannot move, and only arriving on `R` refills.
- Multiple reset cells or repeated use: each arrival refills, all allowed.
- Stepping on the same litter twice: the bit stays cleared.
- Start surrounded by walls: only the start state exists - -1 unless there is no litter.
