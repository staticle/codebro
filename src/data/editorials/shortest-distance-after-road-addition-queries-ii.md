Same setup as the first version - `n` cities in a chain, one-way shortcut queries, and the shortest 0 to `n-1` distance reported after each - but now `n` and the number of queries reach 10^5, so re-running BFS per query is far too slow. The extra guarantee is that no two queries cross: there are no `i != j` with `u_i < u_j < v_i < v_j`. That turns dynamic shortest paths into maintaining a single path.

## The key observation

The current shortest path can be stored as a linked list of kept cities: `nxt[i]` is the next kept city after `i`, and `cnt` is the number of edges on the path. Initially `nxt[i] = i+1` and `cnt = n-1`. A new edge `u -> v` helps only if `v` lies strictly beyond the next kept city after `u`; then every kept city strictly between them can be skipped, so we splice `u` directly to `v` and delete the skipped cities from the list. Because query intervals never cross, a deleted city is never useful again.

## Approach

For a query `(u, v)`, check that `u` is still kept (`nxt[u] != 0`) and that `nxt[u] < v`. Walk `i = nxt[u]` while `i < v`: decrement `cnt`, remember `nxt[i]`, set `nxt[i] = 0` (dead), and move to the remembered successor. Then set `nxt[u] = v`. Append `cnt` either way. Each city is deleted at most once, so the inner walk is amortized constant time per query.

```text
nxt[i] = i + 1 for i in 0..n-2
cnt = n - 1
ans = []
for (u, v) in queries:
    if nxt[u] != 0 and nxt[u] < v:
        i = nxt[u]
        while i < v:
            cnt -= 1
            t = nxt[i]
            nxt[i] = 0
            i = t
        nxt[u] = v
    ans.append(cnt)
return ans
```

Invariant: the kept cities, followed through `nxt`, form a shortest path from 0 to `n-1`, and `cnt` is its length. Initially the chain is the only path. A query with `nxt[u] == 0` starts at a city already bypassed, and one with `nxt[u] >= v` reaches no further than the next kept city, so reaching `nxt[u]` through `v` would take at least two edges instead of one - neither can shorten a path. Otherwise splicing `u -> v` replaces the segment from `u` to `v` by a single edge, which is the best possible for that segment, and removes exactly the cities it bypasses. Non-crossing guarantees those cities are never needed again: a later interval that spans them must contain the whole spliced segment, so the same walk skips them anyway, while a nested or disjoint interval cannot reach them. Hence the path stays shortest and `cnt` is the answer after every query.

## Complexity

- **Time:** `O(n + q)` amortized - each city is removed from the list once, and each query does constant work besides its removals.
- **Space:** `O(n)` for `nxt` and the answer array.

## Edge cases

- A query `(0, n-1)`: `cnt` becomes 1 immediately.
- A query whose head was already bypassed: no-op, because `nxt[u] == 0`.
- A query with `v == nxt[u]`: no improvement, since the condition is strict.
- Shared endpoints, like `(2, 4)` followed by `(4, 8)`: allowed by the guarantee, and each splices independently.
- Nested queries, like `(5, 7)` after `(4, 8)`: both endpoints are dead, so they do nothing.
