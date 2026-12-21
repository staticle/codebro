Everyone in a group of `n` people becomes acquainted through chains of friendship: at a timestamp two people become friends, friendship is symmetric and transitive, and the question is the earliest timestamp at which all `n` people lie in one connected group. The input is `logs`, where `logs[i] = [timestamp, x, y]`, and timestamps are unique.

The constraint that matters is that edges are only ever added. The friendship graph grows monotonically, so the answer is the moment its number of connected components first drops to one. The naive traps are re-running a BFS from every person after every timestamp, which is far too slow for $10^4$ logs, and processing the logs in the given order - they are not guaranteed to be sorted, so the first connecting event you see is not the earliest. A disjoint-set union (DSU) structure tracks exactly the information needed: which component each person belongs to, under edge insertions.

## Approach

1. Create a `parent` array `0..n-1` and a counter `components = n`.
2. Sort `logs` by timestamp ascending.
3. For each `[t, x, y]`: find the roots of `x` and `y` with path compression. If they are equal, the friendship changes nothing - skip it. Otherwise union the two components and decrement `components`.
4. The first time `components` reaches `1`, return `t`.
5. If the logs are exhausted, return `-1`.

```text
earliestAcq(logs, n):
    parent = [0, 1, ..., n-1]
    components = n
    sort logs by timestamp ascending
    for (t, x, y) in logs:
        rx = find(x)
        ry = find(y)
        if rx == ry: continue
        parent[rx] = ry
        components -= 1
        if components == 1: return t
    return -1
```

After processing a prefix of the sorted logs, the DSU components are exactly the connected components of the friendship graph built from those edges: each edge either joins two different components (a union) or lies inside one (skipped), and no edge from the prefix is missed. Sorting means the prefix is precisely the set of friendships that exist at any timestamp up to the current one. So the first union that makes `components == 1` happens at the earliest timestamp where everyone is acquainted. If the graph never becomes connected, no timestamp works and `-1` is returned.

## Complexity

- **Time:** $O(m \log m + m\,\alpha(n))$ - sorting dominates; each of the $m$ logs costs near-constant DSU work.
- **Space:** $O(n)$ for the parent array; the sort may cost $O(m)$ or run in place.

## Edge cases

- Timestamps out of order in the input - the sort is what makes the answer earliest, not first-seen.
- Redundant logs between already-connected people - skipped, and `components` must not be decremented.
- A graph that never connects - return `-1`.
- `n = 2` - the first log touching both people answers immediately.
- Disconnected pairs with huge timestamps - only the connecting event matters.
