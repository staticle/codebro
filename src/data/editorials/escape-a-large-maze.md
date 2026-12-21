The grid is a million by a million, so there are $10^{12}$ squares, but at most 200 of them are blocked. Given `source` and `target`, decide whether a four-directional walk avoiding `blocked` connects them. The naive move is BFS over the whole grid, which cannot finish; the subtler trap is to assume a small blocked cluster is irrelevant, or that a wide-open grid needs a full search before answering `true`.

## The key observation

If `target` is unreachable from `source`, then `source` is locked inside a region whose boundary is made of blocked squares (the grid border can help close it, but a wall of $b$ blocked cells can enclose only about $b^2/2$ cells, so with $b \le 200$ that is at most 20,000 cells). Therefore a search that has visited more than `len(blocked)^2 / 2` cells without finding the target is provably not trapped: it sits in the unbounded region. Running the same capped search from both endpoints is enough. If both escape their local area, both belong to the unbounded region and hence to each other; if one is trapped and cannot see the other, the answer is `false`.

## Approach

- Put the blocked coordinates in a set and set `cap = len(blocked) ** 2 // 2`.
- `dfs(start)` visits neighbors north/east/south/west that are inside the grid, unblocked and unseen, adding each to a shared `vis` set.
- After adding a cell, if `len(vis) > cap`, return `true` immediately: the region is too big to be an enclosure.
- If a neighbor equals the goal, return `true`; otherwise recurse into it.
- Return `dfs(source)` aimed at `target` **and** `dfs(target)` aimed at `source`.

```text
blocked_set = set of blocked cells
cap = |blocked| * |blocked| / 2

search(start, goal):
    vis = empty set
    dfs(p):
        vis.add(p)
        if |vis| > cap: return true
        for q in the 4 neighbors of p:
            if q in grid and q not in blocked_set and q not in vis:
                if q == goal or dfs(q): return true
        return false
    return dfs(start)

return search(source, target) and search(target, source)
```

Each search stops after `cap + 1` cells, so it is really a bounded exploration of the start's local component. If it reaches the goal, reachability is witnessed directly. If it exceeds the cap, the component is larger than any enclosure, so it is the infinite component. If neither happens, the whole component is small and the goal is outside it, so the answer is `false`. Requiring both searches to succeed rules out the case where the source is free but the target is the one trapped in a pocket.

## Complexity

- **Time:** `O(b^2)` with `b = len(blocked) <= 200`. Each search visits at most `cap + 1 = b^2/2 + 1` cells and inspects four neighbors per cell, so the work is independent of the million-by-million dimensions.
- **Space:** `O(b^2)` for the visited sets and the recursion stack, plus `O(b)` for the blocked set.

## Edge cases

- No blocked squares: `cap = 0`, so the first visited cell already exceeds it and both searches return `true`.
- `source` adjacent to `target`: the goal is seen as a neighbor and the search returns immediately.
- Blocked squares that enclose nothing: the search exceeds the cap and reports `true`.
- A wall attached to the grid border can still trap, because the border bounds movement.
- `target` inside a small pocket: the target's search stays under the cap and fails, so the `and` is `false`.
- `source` and `target` are guaranteed distinct and unblocked, so no special casing is needed.
