There are `c` power stations wired by bidirectional cables, all online at the start. Queries either ask for a maintenance check on station `x` - answered by `x` itself if it is online, otherwise by the smallest-id online station in `x`'s grid, or `-1` if that grid has none - or take station `x` offline. The crucial structural fact is that cables never change: the grid partition is static, and only the online/offline flag moves. The trap is re-running a BFS or DFS per query, which is `O(q * (c + e))` and hopeless at `10^5` stations, or scanning a component's members linearly to find the minimum.

## The key observation

Because connectivity is fixed, it can be precomputed once with union-find. The only dynamic part is "smallest online id per grid", which a sorted set per component root answers in logarithmic time: membership for the type-1 check, first element for the minimum, and one erase for going offline.

## Approach

1. Build a union-find over stations `1..c` and union the endpoints of every cable.
2. Insert every station `i` into the sorted set of `find(i)` - initially all stations are online.
3. For a query `[1, x]`: compute `r = find(x)`. If `x` is in `online[r]`, answer `x`; otherwise answer the first element of `online[r]` if the set is non-empty, else `-1`.
4. For a query `[2, x]`: erase `x` from `online[find(x)]`. Erasing a missing key is a no-op, so taking an already-offline station offline changes nothing.

```text
uf = UnionFind(c + 1)
for (u, v) in connections:
    uf.union(u, v)

online = one sorted set per component root
for i in 1 .. c:
    online[uf.find(i)].insert(i)

ans = []
for (type, x) in queries:
    r = uf.find(x)
    if type == 1:
        if x in online[r]:          ans.push(x)
        else if online[r] nonempty: ans.push(min(online[r]))
        else:                       ans.push(-1)
    else:
        online[r].erase(x)
return ans
```

The invariant is that `online[r]` holds exactly the operational stations of the grid rooted at `r`. Roots are stable because cables never change, and every offline event removes exactly one station from exactly its own grid's set. A type-1 query returns `x` precisely when `x` is operational; otherwise the set's minimum is by sorted order the smallest operational id, and an empty set is equivalent to the whole grid being offline - the only case that yields `-1`.

## Complexity

- **Time:** `O((c + e) * alpha(c) + q log c)` - near-linear union-find plus one logarithmic set operation per query.
- **Space:** `O(c + e)` for the union-find arrays, the sorted sets (one entry per station in total) and the answer.

## Edge cases

- No cables: every station is its own grid, so a check on an online station answers itself and on an offline one answers `-1`.
- Taking an already-offline station offline: no-op.
- Every station in a grid offline: type-1 queries on it return `-1`.
- Checking an offline station whose grid still has online members: returns the smallest id, which may be smaller or larger than `x`.
- `c = 1` with `[2, 1]` followed by `[1, 1]`: returns `-1`.
- Isolated stations are components of size one and follow the same rules.
