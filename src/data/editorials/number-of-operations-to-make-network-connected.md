Think of the cables as edges of an undirected graph on `n` computers. Connecting everything means ending with one component and $n-1$ useful cables. Cables that close a cycle are redundant: they can be pulled out without disconnecting anything and re-plugged between components. If the network has $k$ components, exactly $k-1$ spare cables are needed, so the answer is $k-1$ whenever at least that many redundant cables exist. The naive trap is to simulate which cable to move; a disjoint-set union instead counts components and redundant cables in one pass.

## Approach

1. Initialize a parent array `p[i] = i`; `find` follows parents with path compression.
2. Keep `cnt = 0` for redundant cables.
3. For each connection `(a, b)`: if `find(a) == find(b)`, the edge closes a cycle, so `cnt += 1`. Otherwise union the sets and decrement `n`, which now tracks the number of components.
4. After all edges, if `n - 1 > cnt` there are not enough usable cables: return `-1`. Otherwise return `n - 1`.

```text
p = [0, 1, ..., n-1]
cnt = 0
for (a, b) in connections:
    pa = find(a); pb = find(b)
    if pa == pb:
        cnt += 1
    else:
        p[pa] = pb
        n -= 1
return -1 if n - 1 > cnt else n - 1
```

Each successful union merges two components, so after processing all edges `n` equals the number of components $k$. Every rejected edge lies inside one component, so removing it keeps connectivity - it is a spare cable. Joining $k$ components needs at least $k-1$ cables, since one cable can reduce the component count by at most one. If $cnt \ge k-1$, take a spare cable from a cycle and connect two components, repeatedly: exactly $k-1$ operations suffice. If $cnt < k-1$ there simply are not enough cables (equivalently, the total is below $n-1$), so the task is impossible.

## Complexity

- **Time:** `O((n + m) log n)` worst case with path compression alone - effectively linear for these sizes.
- **Space:** `O(n)` for the parent array.

## Edge cases

- `n = 1`: nothing to join, answer `0`.
- Fewer than `n-1` cables in total: `-1`.
- Already connected: `0`.
- A triangle on 3 of 4 computers: one spare cable, one component to attach, answer `1`.
- No duplicate or self connections per constraints, but the DSU would classify them as redundant anyway.
